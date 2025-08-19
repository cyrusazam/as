import {
  users,
  articles,
  topics,
  userSettings,
  type User,
  type UpsertUser,
  type Article,
  type InsertArticle,
  type Topic,
  type InsertTopic,
  type UserSettings,
  type InsertUserSettings,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Article operations
  createArticle(article: InsertArticle): Promise<Article>;
  getArticlesByUserId(userId: string): Promise<Article[]>;
  getArticle(id: string): Promise<Article | undefined>;
  updateArticle(id: string, updates: Partial<InsertArticle>): Promise<Article>;
  deleteArticle(id: string): Promise<void>;
  
  // Topic operations
  getTopics(): Promise<Topic[]>;
  createTopic(topic: InsertTopic): Promise<Topic>;
  
  // Settings operations
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  upsertUserSettings(settings: InsertUserSettings): Promise<UserSettings>;
  
  // Analytics
  getUserStats(userId: string): Promise<{
    totalArticles: number;
    published: number;
    totalViews: number;
    totalEarnings: string;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Article operations
  async createArticle(article: InsertArticle): Promise<Article> {
    const [newArticle] = await db
      .insert(articles)
      .values(article)
      .returning();
    return newArticle;
  }

  async getArticlesByUserId(userId: string): Promise<Article[]> {
    return await db
      .select()
      .from(articles)
      .where(eq(articles.userId, userId))
      .orderBy(desc(articles.createdAt));
  }

  async getArticle(id: string): Promise<Article | undefined> {
    const [article] = await db
      .select()
      .from(articles)
      .where(eq(articles.id, id));
    return article;
  }

  async updateArticle(id: string, updates: Partial<InsertArticle>): Promise<Article> {
    const [article] = await db
      .update(articles)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(articles.id, id))
      .returning();
    return article;
  }

  async deleteArticle(id: string): Promise<void> {
    await db.delete(articles).where(eq(articles.id, id));
  }

  // Topic operations
  async getTopics(): Promise<Topic[]> {
    return await db
      .select()
      .from(topics)
      .orderBy(desc(topics.createdAt));
  }

  async createTopic(topic: InsertTopic): Promise<Topic> {
    const [newTopic] = await db
      .insert(topics)
      .values(topic)
      .returning();
    return newTopic;
  }

  // Settings operations
  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    const [settings] = await db
      .select()
      .from(userSettings)
      .where(eq(userSettings.userId, userId));
    return settings;
  }

  async upsertUserSettings(settings: InsertUserSettings): Promise<UserSettings> {
    const existing = await this.getUserSettings(settings.userId);
    
    if (existing) {
      const [updated] = await db
        .update(userSettings)
        .set({ ...settings, updatedAt: new Date() })
        .where(eq(userSettings.userId, settings.userId))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userSettings)
        .values(settings)
        .returning();
      return created;
    }
  }

  // Analytics
  async getUserStats(userId: string): Promise<{
    totalArticles: number;
    published: number;
    totalViews: number;
    totalEarnings: string;
  }> {
    const userArticles = await db
      .select()
      .from(articles)
      .where(eq(articles.userId, userId));

    const totalArticles = userArticles.length;
    const published = userArticles.filter(a => a.status === 'published').length;
    const totalViews = userArticles.reduce((sum, a) => sum + (a.views || 0), 0);
    const totalEarnings = userArticles.reduce((sum, a) => {
      return sum + parseFloat(a.earnings || '0');
    }, 0).toFixed(2);

    return {
      totalArticles,
      published,
      totalViews,
      totalEarnings,
    };
  }
}

export const storage = new DatabaseStorage();
