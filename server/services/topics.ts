import { storage } from "../storage";
import type { Topic, InsertTopic } from "@shared/schema";

// Mock trending topics data - in a real implementation, this would integrate with Google Trends API
const mockTrendingTopics: Omit<InsertTopic, "id" | "createdAt">[] = [
  {
    title: "AI Photography Revolution",
    searchVolume: 12500,
    competition: "medium",
    seoDifficulty: 42,
    trendPercentage: 15,
    category: "Technology",
    relatedKeywords: ["AI photo editing", "neural photography", "computational imaging"],
    status: "hot"
  },
  {
    title: "Remote Work Productivity",
    searchVolume: 8200,
    competition: "low",
    seoDifficulty: 28,
    trendPercentage: 28,
    category: "Business",
    relatedKeywords: ["work from home", "productivity tips", "remote team"],
    status: "trending"
  },
  {
    title: "Sustainable Technology",
    searchVolume: 15800,
    competition: "high",
    seoDifficulty: 65,
    trendPercentage: 42,
    category: "Environment",
    relatedKeywords: ["green tech", "eco-friendly", "renewable energy"],
    status: "rising"
  },
  {
    title: "Cryptocurrency Investment Strategies",
    searchVolume: 9300,
    competition: "high",
    seoDifficulty: 78,
    trendPercentage: -5,
    category: "Finance",
    relatedKeywords: ["crypto trading", "DeFi", "blockchain investment"],
    status: "hot"
  },
  {
    title: "Mental Health in Digital Age",
    searchVolume: 11200,
    competition: "medium",
    seoDifficulty: 35,
    trendPercentage: 22,
    category: "Health",
    relatedKeywords: ["digital wellness", "screen time", "mindfulness"],
    status: "trending"
  },
  {
    title: "Plant-Based Nutrition Science",
    searchVolume: 6800,
    competition: "low",
    seoDifficulty: 31,
    trendPercentage: 18,
    category: "Health",
    relatedKeywords: ["vegan diet", "plant protein", "nutrition research"],
    status: "rising"
  }
];

export async function getTrendingTopics(): Promise<Topic[]> {
  try {
    // Try to get existing topics from database
    const existingTopics = await storage.getTopics();
    
    // If we have recent topics (less than 24 hours old), return them
    if (existingTopics.length > 0) {
      const latestTopic = existingTopics[0];
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      
      if (latestTopic.createdAt && latestTopic.createdAt > twentyFourHoursAgo) {
        return existingTopics;
      }
    }
    
    // Otherwise, seed with mock data (in production, this would fetch from Google Trends)
    const topics: Topic[] = [];
    for (const topicData of mockTrendingTopics) {
      const topic = await storage.createTopic(topicData);
      topics.push(topic);
    }
    
    return topics;
  } catch (error) {
    console.error("Error fetching trending topics:", error);
    throw new Error("Failed to fetch trending topics");
  }
}

export async function searchTopics(query: string, category?: string): Promise<Topic[]> {
  try {
    const allTopics = await getTrendingTopics();
    
    let filteredTopics = allTopics;
    
    // Filter by search query
    if (query.trim()) {
      const searchTerms = query.toLowerCase().split(" ");
      filteredTopics = filteredTopics.filter(topic => {
        const searchableText = [
          topic.title,
          topic.category,
          ...(topic.relatedKeywords || [])
        ].join(" ").toLowerCase();
        
        return searchTerms.some(term => searchableText.includes(term));
      });
    }
    
    // Filter by category
    if (category && category !== "All Categories") {
      filteredTopics = filteredTopics.filter(topic => topic.category === category);
    }
    
    return filteredTopics;
  } catch (error) {
    console.error("Error searching topics:", error);
    throw new Error("Failed to search topics");
  }
}

export function getTopicCategories(): string[] {
  return [
    "All Categories",
    "Technology",
    "Business", 
    "Health",
    "Finance",
    "Environment",
    "Lifestyle",
    "Education",
    "Entertainment",
    "Sports"
  ];
}
