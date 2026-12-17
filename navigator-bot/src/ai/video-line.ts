/**
 * The one video an answer may end with, and the marks that make it possible. In the guide text the model reads, a
 * sentence only videos back ends in "(video YT0012, worker)"; the id is there only if that video may be sent
 * (src/kb/videos.ts). The model ends its reply with "ভিডিও: [saudi-arabia YT0012]" and code writes the link from
 * facts.csv, only for a fact cited in a section it opened. It never writes a link itself, and no mark reaches
 * the person.
 */
import type { KnowledgeBase } from "../kb/index.ts";

const FACT_ID = "[A-Z]{1,3}\\d{3,5}";
// The model's line: "ভিডিও: [saudi-arabia YT0012]", maybe in bold or with the emoji.
const VIDEO_LINE =
  /^[ \t]*(?:🎥[ \t]*)?\**[ \t]*(?:ভিডিও|[Vv]ideo)[ \t]*:?[ \t]*\**[ \t]*:?[ \t]*\[[^\]\n]*\].*$/gmu;
const PAIR = new RegExp(`([a-z][a-z-]*)[\\s,:]+(${FACT_ID})\\b`, "g");
// "(video YT0012, worker)", "(video, 2022)", the older "(YouTube video)", and a fact id in square brackets.
const MARK = new RegExp(
  `\\s*\\((?:YouTube |ইউটিউব )?(?:[Vv]ideo|ভিডিও)(?: ${FACT_ID})?(?:,[^)\\n]*)?\\)|\\s*\\[(?:[a-z][a-z-]*[\\s,:]+)?${FACT_ID}(?:\\s*,\\s*${FACT_ID})*\\]`,
  "gu",
);
/** A mark whose video may be sent: its fact id and who speaks. */
export const VIDEO_MARK = new RegExp(`\\(video (${FACT_ID})(?:, ([a-z]+))?[^)]*\\)`);
// A link to YouTube the model wrote or copied from an earlier answer.
const OWN_LINE = /^.*🎥.*$/gmu;
const OWN_LINK = /\s*<?https?:\/\/(?:[\w-]+\.)*(?:youtube\.com|youtu\.be)\/[^\s)>\]]*>?/giu;
const SOURCE_LINE = /^[ \t]*\**[ \t]*(?:সূত্র|Source)[ \t]*:/mu;

const LABEL = { bn: "নিজে শুনুন", en: "Hear it yourself" };

/** The reply with its video line turned into a link, above the source line, or dropped; and with no marks left. */
export function withVideo(
  text: string,
  kb: KnowledgeBase,
  opened: readonly number[],
  lang: "en" | "bn" = "bn",
): string {
  const asked = [...text.matchAll(VIDEO_LINE)].flatMap((line) => [...line[0].matchAll(PAIR)]);
  const link = asked
    .map(([, slug = "", fact = ""]) =>
      opened.some((id) => {
        const s = kb.section(id);
        return s?.slug === slug && s.facts.includes(fact);
      })
        ? kb.videoLink(slug, fact)
        : undefined,
    )
    .find((l) => l !== undefined);
  const clean = text
    .replace(VIDEO_LINE, "")
    .replace(OWN_LINE, "")
    .replace(OWN_LINK, "")
    .replace(MARK, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (!link) return clean;
  const line = `🎥 ${LABEL[lang]}: ${link}`;
  const source = clean.search(SOURCE_LINE);
  return source < 0
    ? `${clean}\n\n${line}`
    : `${clean.slice(0, source).trimEnd()}\n\n${line}\n\n${clean.slice(source)}`;
}
