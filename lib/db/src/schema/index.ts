import { relations } from "drizzle-orm";
import {
  jsonb,
  boolean,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const evidenceStageEnum = pgEnum("evidence_stage", [
  "initial",
  "discovery_update",
]);

export const accounts = pgTable("accounts", {
  id: uuid("id").defaultRandom().primaryKey(),
  companyName: text("company_name").notNull().unique(),
  buyerName: text("buyer_name"),
  buyerTitle: text("buyer_title"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const evidenceEvents = pgTable("evidence_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  sourceSystem: text("source_system").notNull(),
  sourceType: text("source_type").notNull(),
  rawText: text("raw_text").notNull(),
  speakerName: text("speaker_name"),
  speakerRole: text("speaker_role"),
  customerDirect: boolean("customer_direct").default(false).notNull(),
  capturedAt: timestamp("captured_at", { withTimezone: true }).defaultNow().notNull(),
  evidenceStage: evidenceStageEnum("evidence_stage").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const thesisVersions = pgTable(
  "thesis_versions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    accountId: uuid("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
    versionNumber: integer("version_number").notNull(),
    thesisJson: jsonb("thesis_json").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => ({
    accountVersionUnique: unique("thesis_versions_account_version_unique").on(
      table.accountId,
      table.versionNumber,
    ),
  }),
);

export const accountsRelations = relations(accounts, ({ many }) => ({
  evidenceEvents: many(evidenceEvents),
  thesisVersions: many(thesisVersions),
}));

export const evidenceEventsRelations = relations(evidenceEvents, ({ one }) => ({
  account: one(accounts, {
    fields: [evidenceEvents.accountId],
    references: [accounts.id],
  }),
}));

export const thesisVersionsRelations = relations(thesisVersions, ({ one }) => ({
  account: one(accounts, {
    fields: [thesisVersions.accountId],
    references: [accounts.id],
  }),
}));