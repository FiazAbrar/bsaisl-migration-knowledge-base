/**
 * What the bot remembers about each person: the guide they asked about, a short profile card, a running
 * summary and the recent messages. People are stored only as a keyed hash of their channel id.
 *
 * Retention (docs/PRIVACY.md): messages are deleted after 90 days; the person (profile, summary, guide)
 * 12 months after their last message. "delete my data" removes everything at once.
 */
import { createHmac } from "node:crypto";
import { and, asc, desc, eq, gt, lt, sql } from "drizzle-orm";
import type { Db } from "../db/client.ts";
import { feedback, turns, users, verifyLog } from "../db/schema.ts";

/** Kept until the person deletes them (Abrar, 20 Dec 2026): no age limit. */
export const TURN_RETENTION_DAYS = Number.POSITIVE_INFINITY;
export const USER_RETENTION_DAYS = Number.POSITIVE_INFINITY;

export type Channel = "whatsapp" | "telegram" | "web";

/** A person's id as stored: HMAC-SHA256 of their channel id, so a database leak reveals no numbers. */
export function userKey(rawId: string, secret: string): string {
  return createHmac("sha256", secret).update(rawId).digest("hex").slice(0, 32);
}

export interface Turn {
  id: number;
  role: "user" | "bot";
  text: string;
  createdAt: Date;
}

export interface UserRecord {
  userKey: string;
  profile: Record<string, unknown>;
  summary: string;
  summarisedTo: number;
  /** Where the person is in an employer check, or null. */
  checkFlow: Record<string, unknown> | null;
  /** "en" when the person asked for English answers; null or absent means Bangla. */
  replyLang?: string | null;
  createdAt: Date;
  lastSeen: Date;
}

/** One employer check, with nothing that identifies the person (verify_log). */
export interface CheckLogRow {
  country: string;
  searchedBy: string;
  queryName: string | null;
  queryNumber: string | null;
  verdict: string;
  reason: string;
  sources: string;
}

export class MemoryStore {
  private readonly db: Db;

  constructor(db: Db) {
    this.db = db;
  }

  /** The person's record, created on first contact. `isNew` is true the first time. */
  async touch(key: string): Promise<{ user: UserRecord; isNew: boolean }> {
    const rows = await this.db
      .insert(users)
      .values({ userKey: key })
      .onConflictDoUpdate({ target: users.userKey, set: { lastSeen: sql`now()` } })
      .returning({
        userKey: users.userKey,
        profile: users.profile,
        summary: users.summary,
        summarisedTo: users.summarisedTo,
        checkFlow: users.checkFlow,
        replyLang: users.replyLang,
        createdAt: users.createdAt,
        lastSeen: users.lastSeen,
        // Postgres: xmax is 0 on a freshly inserted row and set when an existing row was updated.
        inserted: sql<boolean>`(xmax = 0)`,
      });
    const row = rows[0];
    if (!row) throw new Error("Could not save the user");
    const { inserted, ...user } = row;
    return { user, isNew: Boolean(inserted) };
  }

  async get(key: string): Promise<UserRecord | undefined> {
    const rows = await this.db.select().from(users).where(eq(users.userKey, key)).limit(1);
    return rows[0];
  }

  /** "en" for answers in English; null for Bangla (the default). */
  async setReplyLang(key: string, lang: "en" | "bn" | null): Promise<void> {
    await this.db.update(users).set({ replyLang: lang }).where(eq(users.userKey, key));
  }

  async setProfile(key: string, profile: Record<string, unknown>): Promise<void> {
    await this.db.update(users).set({ profile }).where(eq(users.userKey, key));
  }

  async setSummary(key: string, summary: string, summarisedTo: number): Promise<void> {
    await this.db.update(users).set({ summary, summarisedTo }).where(eq(users.userKey, key));
  }

  async setCheckFlow(key: string, state: Record<string, unknown> | null): Promise<void> {
    await this.db.update(users).set({ checkFlow: state }).where(eq(users.userKey, key));
  }

  async logCheck(row: CheckLogRow): Promise<void> {
    await this.db.insert(verifyLog).values(row);
  }

  async addTurn(key: string, role: "user" | "bot", text: string): Promise<number> {
    const rows = await this.db.insert(turns).values({ userKey: key, role, text }).returning({ id: turns.id });
    return rows[0]?.id ?? 0;
  }

  /**
   * Store "was this useful?" for one of this person's answers; a second tap replaces the first. False when
   * the turn isn't this person's answer (or is gone), so a forged button can't rate someone else's.
   */
  async rate(key: string, turnId: number, rating: "up" | "down"): Promise<boolean> {
    const own = await this.db
      .select({ id: turns.id })
      .from(turns)
      .where(and(eq(turns.id, turnId), eq(turns.userKey, key), eq(turns.role, "bot")))
      .limit(1);
    if (own.length === 0) return false;
    await this.db
      .insert(feedback)
      .values({ turnId, rating })
      .onConflictDoUpdate({ target: feedback.turnId, set: { rating, createdAt: new Date() } });
    return true;
  }

  /** The newest turns (up to `limit`), oldest first, after turn id `afterId`. */
  async recentTurns(key: string, limit: number, afterId = 0): Promise<Turn[]> {
    const rows = await this.db
      .select({ id: turns.id, role: turns.role, text: turns.text, createdAt: turns.createdAt })
      .from(turns)
      .where(and(eq(turns.userKey, key), gt(turns.id, afterId)))
      .orderBy(desc(turns.id))
      .limit(limit);
    return rows.reverse();
  }

  /**
   * The newest turns (up to `limit`), oldest first, each with its 👍/👎 if it was rated: what the web page shows
   * again after a reload (GET /api/history).
   */
  async history(key: string, limit: number): Promise<(Turn & { rating: "up" | "down" | null })[]> {
    const rows = await this.db
      .select({
        id: turns.id,
        role: turns.role,
        text: turns.text,
        createdAt: turns.createdAt,
        rating: feedback.rating,
      })
      .from(turns)
      .leftJoin(feedback, eq(feedback.turnId, turns.id))
      .where(eq(turns.userKey, key))
      .orderBy(desc(turns.id))
      .limit(limit);
    return rows.reverse();
  }

  /** Turns from `fromId` (exclusive) to `toId` (inclusive), oldest first: what a summary update folds in. */
  async turnsBetween(key: string, fromId: number, toId: number): Promise<Turn[]> {
    return this.db
      .select({ id: turns.id, role: turns.role, text: turns.text, createdAt: turns.createdAt })
      .from(turns)
      .where(and(eq(turns.userKey, key), gt(turns.id, fromId), sql`${turns.id} <= ${toId}`))
      .orderBy(asc(turns.id));
  }

  /** Delete everything stored about one person ("delete my data" and "reset"). */
  async forget(key: string): Promise<void> {
    await this.db.delete(users).where(eq(users.userKey, key)); // turns go with it (ON DELETE CASCADE)
  }

  /**
   * "reset" and the web page's "New chat": delete the messages, the summary, a check in progress, the reply
   * language and the bot's notes of what it already told them, but keep what the person told the bot about
   * themselves (the rest of the profile), so a new chat doesn't start from nothing. "delete my data" is forget().
   */
  async clearConversation(key: string): Promise<void> {
    const user = await this.get(key);
    if (!user) return;
    const { told: _told, ...profile } = user.profile;
    await this.db.delete(turns).where(eq(turns.userKey, key)); // their ratings go with them (ON DELETE CASCADE)
    await this.db
      .update(users)
      .set({ profile, summary: "", summarisedTo: 0, checkFlow: null, replyLang: null })
      .where(eq(users.userKey, key));
  }

  /** Apply the retention rules. Returns how many rows were deleted. */
  async purge(now = new Date()): Promise<{ turns: number; users: number }> {
    if (!Number.isFinite(TURN_RETENTION_DAYS) && !Number.isFinite(USER_RETENTION_DAYS))
      return { turns: 0, users: 0 };
    const turnCutoff = new Date(now.getTime() - TURN_RETENTION_DAYS * 86_400_000);
    const userCutoff = new Date(now.getTime() - USER_RETENTION_DAYS * 86_400_000);
    const t = await this.db.delete(turns).where(lt(turns.createdAt, turnCutoff)).returning({ id: turns.id });
    const u = await this.db
      .delete(users)
      .where(lt(users.lastSeen, userCutoff))
      .returning({ k: users.userKey });
    await this.db.delete(verifyLog).where(lt(verifyLog.createdAt, userCutoff));
    return { turns: t.length, users: u.length };
  }
}
