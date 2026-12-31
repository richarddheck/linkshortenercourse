import {
  index,
  integer,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

export const linksTable = pgTable(
  "links",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    userId: varchar({ length: 255 }).notNull(),
    originalUrl: text().notNull(),
    slug: varchar({ length: 64 }).notNull().unique(),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp({ withTimezone: true })
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("links_user_id_idx").on(table.userId)],
);

export const clicksTable = pgTable(
  "clicks",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    linkId: integer()
      .notNull()
      .references(() => linksTable.id, { onDelete: "cascade" }),
    clickedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
    referrer: text(),
    userAgent: text(),
  },
  (table) => [index("clicks_link_id_idx").on(table.linkId)],
);

export type Link = typeof linksTable.$inferSelect;
export type NewLink = typeof linksTable.$inferInsert;
export type Click = typeof clicksTable.$inferSelect;
export type NewClick = typeof clicksTable.$inferInsert;
