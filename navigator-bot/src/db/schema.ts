/**
 * The bot's own tables (Chat SDK keeps its locks and duplicate checks in its own chat_state_* tables).
 * Users appear only as `user_key`, a keyed hash of their WhatsApp number, Telegram id or web session.
 * Change this file, then `npm run db:generate` to write the migration.
 */
import { sql } from "drizzle-orm";
import {
  bigint,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/** What the bot remembers about a person between chats: kept 12 months after their last message. */
export const users = pgTable("users", {
  userKey: text("user_key").primaryKey(),
  /** No longer used: the AI works out the country itself. Dropping the column needs a migration. */
  country: text("country"),
  /** The profile card (destination, job, stage, money paid, agency, worries): see src/memory/profile.ts. */
  profile: jsonb("profile").$type<Record<string, unknown>>().notNull().default({}),
  /** Running summary of turns that no longer fit in the context budget. */
  summary: text("summary").notNull().default(""),
  /** Highest turn id already folded into the summary. */
  summarisedTo: bigint("summarised_to", { mode: "number" }).notNull().default(0),
  /** Where the person is in an employer check (src/checks/chat/company-flow.ts), or null. */
  checkFlow: jsonb("check_flow").$type<Record<string, unknown> | null>(),
  /** "en" when the person asked for answers in English; null means Bangla, the default. */
  replyLang: text("reply_lang"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastSeen: timestamp("last_seen", { withTimezone: true }).notNull().defaultNow(),
});

/** Messages in both directions: kept 90 days. */
export const turns = pgTable(
  "turns",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    userKey: text("user_key")
      .notNull()
      .references(() => users.userKey, { onDelete: "cascade" }),
    role: text("role", { enum: ["user", "bot"] }).notNull(),
    text: text("text").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("turns_user_id").on(t.userKey, t.id), index("turns_created_at").on(t.createdAt)],
);

/**
 * "Was this answer useful?" (conversation/buttons.ts): one rating per answer, the bot's turn it rates.
 * It goes when that turn goes (90 days, or "delete my data"), so it never outlives the answer.
 */
export const feedback = pgTable(
  "feedback",
  {
    turnId: bigint("turn_id", { mode: "number" })
      .primaryKey()
      .references(() => turns.id, { onDelete: "cascade" }),
    rating: text("rating", { enum: ["up", "down"] }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("feedback_created_at").on(t.createdAt)],
);

/**
 * Messages received but not yet answered, so a restart can't lose a reply. A row is deleted as soon as
 * the reply is sent; anything left after a crash is answered at start-up (or dropped after an hour).
 */
export const inbox = pgTable("inbox", {
  id: text("id").primaryKey(),
  channel: text("channel").notNull(),
  threadId: text("thread_id").notNull(),
  userKey: text("user_key").notNull(),
  text: text("text").notNull(),
  attempts: integer("attempts").notNull().default(0),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
});

export const guardCounts = pgTable("guard_counts", {
  key: text("key").primaryKey(),
  n: integer("n").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const guardSpend = pgTable(
  "guard_spend",
  {
    channel: text("channel").notNull(),
    day: integer("day").notNull(),
    usd: doublePrecision("usd").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.channel, t.day] })],
);

/** The last version of the guides that passed the safe-swap check. One row. */
export const kbState = pgTable("kb_state", {
  id: integer("id").primaryKey().default(1),
  commit: text("commit"),
  counts: jsonb("counts").$type<Record<string, number>>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().default(sql`now()`),
});

/**
 * One row per employer check, with no link to the person: what was searched and what came out. For
 * checking the checker's quality and seeing which employer names are going round. Kept 12 months.
 */
export const verifyLog = pgTable(
  "verify_log",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    country: text("country").notNull(),
    searchedBy: text("searched_by").notNull(),
    /** The company name as typed, cleaned (lower case, spaces), at most 120 characters. */
    queryName: text("query_name"),
    queryNumber: text("query_number"),
    verdict: text("verdict").notNull(),
    reason: text("reason").notNull(),
    sources: text("sources").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("verify_log_created_at").on(t.createdAt)],
);

/**
 * Whole registers downloaded as open data (Serbia's APR, Mongolia's GASR), searched locally by the employer
 * check (src/db/register-store.ts). Company data only: never people's names from those files. A load writes
 * rows under a new `batch`, then points register_loads at it, then deletes the old batch, so a search never
 * sees half a load.
 */
export const registerRows = pgTable(
  "register_rows",
  {
    source: text("source").notNull(),
    batch: integer("batch").notNull(),
    /** The registration number, canonical form. */
    id: text("id").notNull(),
    /** A second number for the same company (Mongolia's 10-digit state registration number). */
    altId: text("alt_id"),
    name: text("name").notNull(),
    /** The name folded to plain Latin letters (src/checks/company/core/fold.ts), for searching. */
    nameKey: text("name_key").notNull(),
    statusRaw: text("status_raw").notNull(),
    legalForm: text("legal_form"),
    town: text("town"),
    address: text("address"),
    incorporatedOn: text("incorporated_on"),
  },
  (t) => [
    index("register_rows_id").on(t.source, t.batch, t.id),
    index("register_rows_alt_id").on(t.source, t.batch, t.altId),
  ],
);

/** The batch each register's searches read, and when it was loaded. */
export const registerLoads = pgTable("register_loads", {
  source: text("source").primaryKey(),
  batch: integer("batch").notNull(),
  rowCount: integer("row_count").notNull(),
  /** The register's own cut-off date, when the file gives one. */
  dataDate: text("data_date"),
  loadedAt: timestamp("loaded_at", { withTimezone: true }).notNull(),
});
