import { createServerFn } from '@tanstack/react-start';
import { sql } from 'drizzle-orm';
import { adminApiMiddleware } from '@/middlewares/admin-middleware';
import { getDb } from '@/db';
import { rares } from '@/squishy/catalog';

export type CalendarTotals = {
  total: number;
  attributed: number;
  users: number;
};

export type CalendarUserRow = {
  email: string;
  name: string;
  calendars: number;
};

export type RareTotals = {
  draws: number;
  users: number;
  trialDraws: number;
};

export type RareUserRow = {
  email: string;
  name: string;
  draws: number;
  latest: number;
};

/**
 * Admin: Advent calendar creation stats. Calendars are attributed to the
 * signed-in user when one exists (see advent.server.ts); anonymous
 * creations are counted only in the totals.
 */
export const adminCalendarStats = createServerFn({ method: 'GET' })
  .middleware([adminApiMiddleware])
  .handler(async () => {
    const db = getDb();
    const totals = (await db.get<CalendarTotals>(sql`
      SELECT count(*) AS total,
             coalesce(sum(user_id IS NOT NULL), 0) AS attributed,
             count(DISTINCT user_id) AS users
      FROM advent
    `)) ?? { total: 0, attributed: 0, users: 0 };
    const users = (await db.all<CalendarUserRow>(sql`
      SELECT u.email, coalesce(u.name, '') AS name, count(*) AS calendars
      FROM advent a JOIN user u ON u.id = a.user_id
      GROUP BY a.user_id
      ORDER BY calendars DESC, u.email ASC
      LIMIT 100
    `)) as CalendarUserRow[];
    return { totals, users };
  });

/**
 * Admin: rare blind-box draw stats. `prize` stores the toy id for winning
 * boxes, so rare draws are the plays whose prize is one of the rare toys.
 */
export const adminRareStats = createServerFn({ method: 'GET' })
  .middleware([adminApiMiddleware])
  .handler(async () => {
    const db = getDb();
    const rareIds = rares.map((toy) => toy.id);
    const inList = sql.join(
      rareIds.map((id) => sql`${id}`),
      sql`, `
    );
    const totals = (await db.get<RareTotals>(sql`
      SELECT count(*) AS draws,
             count(DISTINCT user_id) AS users,
             coalesce(sum(trial), 0) AS trialDraws
      FROM draw_play
      WHERE prize IN (${inList})
    `)) ?? { draws: 0, users: 0, trialDraws: 0 };
    const users = (await db.all<RareUserRow>(sql`
      SELECT u.email, coalesce(u.name, '') AS name, count(*) AS draws,
             max(p.created_at) AS latest
      FROM draw_play p JOIN user u ON u.id = p.user_id
      WHERE p.prize IN (${inList})
      GROUP BY p.user_id
      ORDER BY draws DESC, latest DESC
      LIMIT 100
    `)) as RareUserRow[];
    return { totals, users };
  });
