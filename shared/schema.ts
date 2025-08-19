import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  decimal,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  vocalUsername: varchar("vocal_username"),
  openaiApiKey: varchar("openai_api_key"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Articles table
export const articles = pgTable("articles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  title: text("title").notNull(),
  content: text("content").notNull(),
  excerpt: text("excerpt"),
  status: varchar("status").notNull().default("draft"), // draft, published, scheduled
  keywords: text("keywords").array(),
  category: varchar("category"),
  wordCount: integer("word_count"),
  seoScore: integer("seo_score"),
  views: integer("views").default(0),
  earnings: decimal("earnings", { precision: 10, scale: 2 }).default("0.00"),
  imageUrl: varchar("image_url"),
  publishedAt: timestamp("published_at"),
  scheduledFor: timestamp("scheduled_for"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Topics table for trending topics
export const topics = pgTable("topics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  searchVolume: integer("search_volume"),
  competition: varchar("competition"), // low, medium, high
  seoDifficulty: integer("seo_difficulty"),
  trendPercentage: integer("trend_percentage"),
  category: varchar("category"),
  relatedKeywords: text("related_keywords").array(),
  status: varchar("status").default("hot"), // hot, trending, rising
  createdAt: timestamp("created_at").defaultNow(),
});

// Settings table
export const userSettings = pgTable("user_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  autoPublish: boolean("auto_publish").default(false),
  includeImages: boolean("include_images").default(true),
  emailNotifications: boolean("email_notifications").default(false),
  defaultSchedule: varchar("default_schedule").default("immediate"),
  imageProvider: varchar("image_provider").default("dalle"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Type exports
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type InsertArticle = typeof articles.$inferInsert;
export type Article = typeof articles.$inferSelect;

export type InsertTopic = typeof topics.$inferInsert;
export type Topic = typeof topics.$inferSelect;

export type InsertUserSettings = typeof userSettings.$inferInsert;
export type UserSettings = typeof userSettings.$inferSelect;

// Zod schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertArticleSchema = createInsertSchema(articles).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTopicSchema = createInsertSchema(topics).omit({
  id: true,
  createdAt: true,
});

export const insertUserSettingsSchema = createInsertSchema(userSettings).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const generateArticleSchema = z.object({
  topic: z.string().min(1, "Topic is required"),
  keywords: z.string().optional(),
  length: z.enum(["short", "medium", "long"]).default("medium"),
  style: z.enum(["informative", "conversational", "professional", "creative"]).default("informative"),
  audience: z.enum(["general", "beginners", "professionals", "technical"]).default("general"),
  includeImages: z.boolean().default(true),
  seoOptimization: z.boolean().default(true),
});

export type GenerateArticleRequest = z.infer<typeof generateArticleSchema>;
