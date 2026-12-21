/**
 * What the admin dashboard reads (src/admin/routes.ts). Read-only: nothing here writes or deletes. Days are
 * Bangladesh days (Asia/Dhaka), like the limits and budgets (src/guard/guard.ts).
 */
import { asc, eq, sql } from "drizzle-orm";
import type { Db } from "../db/client.ts";
import { feedback, turns, users } from "../db/schema.ts";

const TZ = "Asia/Dhaka";

export interface DayRow {
  day: string;
  newUsers: number;
  activeUsers: number;
  questions: number;
  replies: number;
}

export interface Overview {
  totals: {
    users: number;
    active7: number;
    active30: number;
    returning: number;
    withMemory: number;
    questions: number;
    ratingsUp: number;
    ratingsDown: number;
    checks30: number;
    spend30: number;
  };
  days: DayRow[];
  spend: { day: string; channel: string; usd: number }[];
  /** How many memory cards have each field filled, and the most common destinations. */
  memoryFields: { field: string; n: number }[];
  destinations: { name: string; n: number }[];
  checks: { verdict: string; n: number }[];
  downRated: { turnId: number; userKey: string; question: string; answer: string; at: Date }[];
  /** The newest questions people asked, with the country on their memory card. */
  latestQuestions: { userKey: string; text: string; at: Date; destination: string }[];
}

export interface UserRow {
  userKey: string;
  createdAt: Date;
  lastSeen: Date;
  turns: number;
  profile: Record<string, unknown>;
}

export interface UserDetail {
  user: {
    userKey: string;
    profile: Record<string, unknown>;
    summary: string;
    replyLang: string | null;
    checkFlow: Record<string, unknown> | null;
    createdAt: Date;
    lastSeen: Date;
  };
  turns: { id: number; role: "user" | "bot"; text: string; createdAt: Date; rating: string | null }[];
}

const MEMORY_FIELDS = [
  "goal",
  "destination",
  "job",
  "experience",
  "district",
  "stage",
  "hasPassport",
  "oepRegistered",
  "hasOffer",
  "moneyPaid",
  "agency",
  "sex",
  "worries",
  "told",
  "guesses",
];

type Rows<T> = { rows: T[] } | T[];
const rowsOf = <T>(r: Rows<T>): T[] => (Array.isArray(r) ? r : r.rows);

export class AdminQueries {
  private readonly db: Db;

  constructor(db: Db) {
    this.db = db;
  }

  private async all<T>(query: ReturnType<typeof sql>): Promise<T[]> {
    return rowsOf((await this.db.execute(query)) as unknown as Rows<T>);
  }

  async overview(days = 30): Promise<Overview> {
    const since = sql`now() - make_interval(days => ${days})`;
    const [t] = await this.all<Record<string, string | number | null>>(sql`
      select
        (select count(*) from users) as users,
        (select count(*) from users where last_seen > now() - interval '7 days') as active7,
        (select count(*) from users where last_seen > now() - interval '30 days') as active30,
        (select count(*) from users where last_seen - created_at > interval '1 day') as returning,
        (select count(*) from users where profile <> '{}'::jsonb) as with_memory,
        (select count(*) from turns where role = 'user') as questions,
        (select count(*) from feedback where rating = 'up') as up,
        (select count(*) from feedback where rating = 'down') as down,
        (select count(*) from verify_log where created_at > ${since}) as checks30,
        (select coalesce(sum(usd), 0) from guard_spend
          where day > floor((extract(epoch from now()) + 6 * 3600) / 86400) - ${days}) as spend30`);
    const n = (k: string) => Number(t?.[k] ?? 0);

    const dayRows = await this.all<Record<string, string | number>>(sql`
      with d as (
        select generate_series(
          (now() at time zone ${TZ})::date - ${days - 1}::int, (now() at time zone ${TZ})::date, interval '1 day'
        )::date as day
      )
      select to_char(d.day, 'YYYY-MM-DD') as day,
        (select count(*) from users u where (u.created_at at time zone ${TZ})::date = d.day) as new_users,
        (select count(distinct t.user_key) from turns t
          where t.role = 'user' and (t.created_at at time zone ${TZ})::date = d.day) as active_users,
        (select count(*) from turns t where t.role = 'user' and (t.created_at at time zone ${TZ})::date = d.day) as questions,
        (select count(*) from turns t where t.role = 'bot' and (t.created_at at time zone ${TZ})::date = d.day) as replies
      from d order by d.day`);

    const spend = await this.all<{ day: string; channel: string; usd: number }>(sql`
      select to_char(to_timestamp(day::bigint * 86400) at time zone 'UTC', 'YYYY-MM-DD') as day, channel,
        usd::float8 as usd
      from guard_spend
      where day > floor((extract(epoch from now()) + 6 * 3600) / 86400) - ${days}
      order by day, channel`);

    const fields = await this.all<{ field: string; n: number }>(sql`
      select f as field, count(*) filter (where u.profile ? f)::int as n
      from users u, unnest(${sql.raw(`array[${MEMORY_FIELDS.map((f) => `'${f}'`).join(",")}]`)}::text[]) as f
      group by f`);
    const order = new Map(MEMORY_FIELDS.map((f, i) => [f, i]));
    fields.sort((a, b) => (order.get(a.field) ?? 0) - (order.get(b.field) ?? 0));

    const destinations = await this.all<{ name: string; n: number }>(sql`
      select initcap(lower(trim(profile->>'destination'))) as name, count(*)::int as n
      from users where coalesce(profile->>'destination', '') <> ''
      group by 1 order by n desc, name limit 10`);

    const checks = await this.all<{ verdict: string; n: number }>(sql`
      select verdict, count(*)::int as n from verify_log where created_at > ${since}
      group by verdict order by n desc`);

    const downRated = await this.all<{
      turnId: number;
      userKey: string;
      question: string;
      answer: string;
      at: Date;
    }>(sql`
      select f.turn_id as "turnId", b.user_key as "userKey", b.text as answer, f.created_at as at,
        coalesce((select q.text from turns q where q.user_key = b.user_key and q.role = 'user' and q.id < b.id
          order by q.id desc limit 1), '') as question
      from feedback f join turns b on b.id = f.turn_id
      where f.rating = 'down' order by f.created_at desc limit 20`);

    const latest = await this.all<{
      userKey: string;
      text: string;
      at: Date;
      destination: string | null;
    }>(sql`
      select t.user_key as "userKey", t.text, t.created_at as at, u.profile->>'destination' as destination
      from turns t join users u on u.user_key = t.user_key
      where t.role = 'user' order by t.created_at desc limit 25`);

    return {
      totals: {
        users: n("users"),
        active7: n("active7"),
        active30: n("active30"),
        returning: n("returning"),
        withMemory: n("with_memory"),
        questions: n("questions"),
        ratingsUp: n("up"),
        ratingsDown: n("down"),
        checks30: n("checks30"),
        spend30: n("spend30"),
      },
      days: dayRows.map((r) => ({
        day: String(r.day),
        newUsers: Number(r.new_users),
        activeUsers: Number(r.active_users),
        questions: Number(r.questions),
        replies: Number(r.replies),
      })),
      spend: spend.map((r) => ({ ...r, usd: Number(r.usd) })),
      memoryFields: fields.map((r) => ({ field: r.field, n: Number(r.n) })),
      destinations: destinations.map((r) => ({ name: r.name, n: Number(r.n) })),
      checks: checks.map((r) => ({ verdict: r.verdict, n: Number(r.n) })),
      downRated: downRated.map((r) => ({ ...r, turnId: Number(r.turnId), at: new Date(r.at) })),
      latestQuestions: latest.map((r) => ({ ...r, at: new Date(r.at), destination: r.destination ?? "" })),
    };
  }

  /** People, most recently seen first. */
  async users(limit = 50, offset = 0): Promise<{ rows: UserRow[]; total: number }> {
    const rows = await this.all<{
      user_key: string;
      created_at: Date;
      last_seen: Date;
      turns: number;
      profile: Record<string, unknown>;
    }>(sql`
      select u.user_key, u.created_at, u.last_seen, u.profile,
        (select count(*) from turns t where t.user_key = u.user_key)::int as turns
      from users u order by u.last_seen desc limit ${limit} offset ${offset}`);
    const [total] = await this.all<{ n: number }>(sql`select count(*)::int as n from users`);
    return {
      rows: rows.map((r) => ({
        userKey: r.user_key,
        createdAt: new Date(r.created_at),
        lastSeen: new Date(r.last_seen),
        turns: Number(r.turns),
        profile: r.profile ?? {},
      })),
      total: Number(total?.n ?? 0),
    };
  }

  async user(key: string): Promise<UserDetail | undefined> {
    const [user] = await this.db.select().from(users).where(eq(users.userKey, key)).limit(1);
    if (!user) return undefined;
    const list = await this.db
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
      .orderBy(asc(turns.id));
    return {
      user: {
        userKey: user.userKey,
        profile: user.profile,
        summary: user.summary,
        replyLang: user.replyLang,
        checkFlow: user.checkFlow,
        createdAt: user.createdAt,
        lastSeen: user.lastSeen,
      },
      turns: list.map((t) => ({ ...t, rating: t.rating ?? null })),
    };
  }
}
