import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateArticle, generateImage } from "./services/openai";
import { getTrendingTopics, searchTopics, getTopicCategories } from "./services/topics";
import { 
  generateArticleSchema, 
  insertArticleSchema, 
  insertUserSettingsSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Dashboard routes
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Topic routes
  app.get('/api/topics', async (req, res) => {
    try {
      const { search, category } = req.query;
      
      let topics;
      if (search || category) {
        topics = await searchTopics(
          search as string || "", 
          category as string
        );
      } else {
        topics = await getTrendingTopics();
      }
      
      res.json(topics);
    } catch (error) {
      console.error("Error fetching topics:", error);
      res.status(500).json({ message: "Failed to fetch topics" });
    }
  });

  app.get('/api/topics/categories', async (req, res) => {
    try {
      const categories = getTopicCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching categories:", error);
      res.status(500).json({ message: "Failed to fetch categories" });
    }
  });

  // Article generation routes
  app.post('/api/articles/generate', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      const validatedData = generateArticleSchema.parse(req.body);
      
      // Use user's OpenAI key if available, otherwise use system key
      const apiKey = user?.openaiApiKey || process.env.OPENAI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ 
          message: "OpenAI API key not configured. Please add your API key in settings." 
        });
      }

      const generatedArticle = await generateArticle({
        topic: validatedData.topic,
        keywords: validatedData.keywords,
        length: validatedData.length,
        style: validatedData.style,
        audience: validatedData.audience,
        includeImages: validatedData.includeImages,
        seoOptimization: validatedData.seoOptimization,
      }, apiKey);

      // Generate image if requested
      let imageUrl;
      if (validatedData.includeImages && generatedArticle.imagePrompt) {
        try {
          const imageResult = await generateImage(generatedArticle.imagePrompt, apiKey);
          imageUrl = imageResult.url;
        } catch (imageError) {
          console.warn("Failed to generate image:", imageError);
          // Continue without image
        }
      }

      // Save as draft article
      const article = await storage.createArticle({
        userId,
        title: generatedArticle.title,
        content: generatedArticle.content,
        excerpt: generatedArticle.excerpt,
        keywords: generatedArticle.keywords,
        wordCount: generatedArticle.wordCount,
        seoScore: generatedArticle.seoScore,
        imageUrl,
        status: "draft",
      });

      res.json({
        article,
        generated: generatedArticle,
      });
    } catch (error) {
      console.error("Error generating article:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Failed to generate article" 
      });
    }
  });

  // Article CRUD routes
  app.get('/api/articles', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const articles = await storage.getArticlesByUserId(userId);
      res.json(articles);
    } catch (error) {
      console.error("Error fetching articles:", error);
      res.status(500).json({ message: "Failed to fetch articles" });
    }
  });

  app.get('/api/articles/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const article = await storage.getArticle(req.params.id);
      
      if (!article || article.userId !== userId) {
        return res.status(404).json({ message: "Article not found" });
      }
      
      res.json(article);
    } catch (error) {
      console.error("Error fetching article:", error);
      res.status(500).json({ message: "Failed to fetch article" });
    }
  });

  app.put('/api/articles/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const article = await storage.getArticle(req.params.id);
      
      if (!article || article.userId !== userId) {
        return res.status(404).json({ message: "Article not found" });
      }

      const updates = req.body;
      const updatedArticle = await storage.updateArticle(req.params.id, updates);
      res.json(updatedArticle);
    } catch (error) {
      console.error("Error updating article:", error);
      res.status(500).json({ message: "Failed to update article" });
    }
  });

  app.delete('/api/articles/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const article = await storage.getArticle(req.params.id);
      
      if (!article || article.userId !== userId) {
        return res.status(404).json({ message: "Article not found" });
      }

      await storage.deleteArticle(req.params.id);
      res.json({ message: "Article deleted successfully" });
    } catch (error) {
      console.error("Error deleting article:", error);
      res.status(500).json({ message: "Failed to delete article" });
    }
  });

  // Settings routes
  app.get('/api/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const settings = await storage.getUserSettings(userId);
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.post('/api/settings', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertUserSettingsSchema.parse({
        ...req.body,
        userId,
      });

      const settings = await storage.upsertUserSettings(validatedData);
      res.json(settings);
    } catch (error) {
      console.error("Error saving settings:", error);
      res.status(500).json({ message: "Failed to save settings" });
    }
  });

  // Update user profile (including API keys)
  app.put('/api/user/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { vocalUsername, openaiApiKey } = req.body;
      
      const user = await storage.upsertUser({
        id: userId,
        vocalUsername,
        openaiApiKey,
      });
      
      res.json(user);
    } catch (error) {
      console.error("Error updating profile:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
