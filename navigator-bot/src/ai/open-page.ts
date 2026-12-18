/**
 * open_page: reads one web page as plain text. Only an address a search in this answer returned can be opened, and
 * never a local or private one: the address is checked when the connection is made, and again after each redirect, so
 * a name that points inside our network is refused too. A site that says no is left alone.
 */
import { lookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP, type LookupFunction } from "node:net";
import { describeError, logger } from "../ops/logger.ts";

const TIMEOUT_MS = 8_000;
const MAX_BYTES = 1_000_000;
const MAX_CHARS = 10_000;
const MAX_REDIRECTS = 3;

const PRIVATE = new BlockList();
for (const [net, bits] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 3],
] as const)
  PRIVATE.addSubnet(net, bits, "ipv4");
// Ordinary IPv6 addresses all start with 2 or 3; of those, the ones that carry an IPv4 address inside are refused.
const PUBLIC_V6 = new BlockList();
PUBLIC_V6.addSubnet("2000::", 3, "ipv6");
const ODD_V6 = new BlockList();
ODD_V6.addSubnet("2001::", 23, "ipv6");
ODD_V6.addSubnet("2001:db8::", 32, "ipv6");
ODD_V6.addSubnet("2002::", 16, "ipv6");

/** An address on the open internet, not this machine or its network. */
export function isPublicIp(ip: string): boolean {
  if (isIP(ip) === 4) return !PRIVATE.check(ip, "ipv4");
  return isIP(ip) === 6 && PUBLIC_V6.check(ip, "ipv6") && !ODD_V6.check(ip, "ipv6");
}

/** An http(s) address with a real host name on its usual port; never a bare IP or a name and password. */
export function openableUrl(address: string): URL | undefined {
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return undefined;
  }
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (!/^https?:$/.test(url.protocol) || url.port || url.username || url.password) return undefined;
  if (isIP(host) || !host.includes(".") || /\.(?:local|localhost|internal|lan|home|arpa)\.?$/i.test(host))
    return undefined;
  return url;
}

/** Looks the name up, and fails if any answer is not public. The connection goes to the address checked here. */
const publicLookup: LookupFunction = (hostname, options, done) => {
  lookup(hostname, { family: options.family, all: true }, (err, found) => {
    if (err) return done(err, "", 0);
    const first = found[0];
    if (!first || found.some((a) => !isPublicIp(a.address)))
      return done(new Error("not a public address"), "", 0);
    if (options.all) return done(null, found);
    done(null, first.address, first.family);
  });
};

interface Reply {
  status: number;
  location: string | undefined;
  type: string;
  body: string;
}

export type Getter = (url: URL, signal: AbortSignal) => Promise<Reply>;

const get: Getter = (url, signal) =>
  new Promise((resolve, reject) => {
    const req = (url.protocol === "https:" ? https : http).get(
      url,
      {
        lookup: publicLookup,
        signal,
        headers: {
          "user-agent": "PageReader/1.0",
          accept: "text/html,text/plain",
          "accept-encoding": "identity",
        },
      },
      (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        const finish = () =>
          resolve({
            status: res.statusCode ?? 0,
            location: res.headers.location,
            type: String(res.headers["content-type"] ?? ""),
            body: Buffer.concat(chunks).toString("utf-8"),
          });
        res.on("data", (c: Buffer) => {
          chunks.push(c);
          size += c.length;
          // A longer page is cut here: what was read is enough.
          if (size > MAX_BYTES) {
            finish();
            req.destroy();
          }
        });
        res.on("end", finish);
        res.on("error", reject);
      },
    );
    req.on("error", reject);
  });

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

/** A page's words: no scripts, styles, menus or tags, one line per block. */
export function pageText(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|noscript|svg|head|nav|footer|form|iframe)\b[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<\/?(?:p|div|li|tr|h[1-6]|br|section|article|ul|ol|table)\b[^>]*>/gi, "\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(?:#(\d+)|#x([\da-f]+)|([a-z]+));/gi, (all, dec, hex, name) => {
      const code = dec ? Number(dec) : hex ? Number.parseInt(hex, 16) : undefined;
      if (code !== undefined) return code > 0 && code < 0x110000 ? String.fromCodePoint(code) : " ";
      return ENTITIES[String(name).toLowerCase()] ?? all;
    })
    .replace(/[^\S\n]+/g, " ")
    .replace(/ ?\n[\s\n]*/g, "\n")
    .trim();
}

/** The page's text, or undefined if it can't be read. */
export async function readPage(address: string, fetchOne: Getter = get): Promise<string | undefined> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let next = address;
  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const url = openableUrl(next);
      if (!url) return undefined;
      const r = await fetchOne(url, signal);
      if (r.status >= 300 && r.status < 400 && r.location) {
        next = new URL(r.location, url).href;
        continue;
      }
      if (r.status !== 200 || !/^text\/(?:html|plain)|^application\/xhtml/i.test(r.type)) return undefined;
      return (/^text\/plain/i.test(r.type) ? r.body : pageText(r.body)).slice(0, MAX_CHARS) || undefined;
    }
  } catch (err) {
    logger.info({ err: describeError(err) }, "A web page couldn't be opened");
  }
  return undefined;
}
