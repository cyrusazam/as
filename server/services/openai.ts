import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || process.env.OPENAI_KEY || ""
});

export interface ArticleGenerationRequest {
  topic: string;
  keywords?: string;
  length: "short" | "medium" | "long";
  style: "informative" | "conversational" | "professional" | "creative";
  audience: "general" | "beginners" | "professionals" | "technical";
  includeImages: boolean;
  seoOptimization: boolean;
}

export interface GeneratedArticle {
  title: string;
  content: string;
  excerpt: string;
  keywords: string[];
  seoScore: number;
  wordCount: number;
  imagePrompt?: string;
}

export async function generateArticle(
  request: ArticleGenerationRequest,
  userApiKey?: string
): Promise<GeneratedArticle> {
  try {
    const client = userApiKey ? new OpenAI({ apiKey: userApiKey }) : openai;
    
    const wordCounts = {
      short: "800-1200",
      medium: "1200-2000", 
      long: "2000-3000"
    };

    const keywordsText = request.keywords ? `Target keywords: ${request.keywords}` : "";
    const seoText = request.seoOptimization ? "Optimize for SEO with proper heading structure (H1, H2, H3), keyword density, and meta-friendly content." : "";
    
    const prompt = `Write a ${request.style} article about "${request.topic}" for ${request.audience} audience. 
    ${keywordsText}
    Length: ${wordCounts[request.length]} words.
    ${seoText}
    
    Structure the article with:
    - Compelling title
    - Brief excerpt (2-3 sentences)
    - Introduction
    - Main content with proper headings
    - Conclusion
    
    ${request.includeImages ? "Also provide a detailed image prompt for an AI image generator to create a relevant hero image." : ""}
    
    Return the response as JSON with the following structure:
    {
      "title": "Article title",
      "content": "Full article content with markdown formatting",
      "excerpt": "Brief article summary",
      "keywords": ["keyword1", "keyword2", "keyword3"],
      "seoScore": 85,
      "wordCount": 1500,
      ${request.includeImages ? '"imagePrompt": "Detailed image generation prompt"' : ""}
    }`;

    const response = await client.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are an expert content writer and SEO specialist. Create high-quality, engaging articles optimized for online publishing platforms like Vocal Media."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    
    return {
      title: result.title,
      content: result.content,
      excerpt: result.excerpt,
      keywords: result.keywords || [],
      seoScore: result.seoScore || 75,
      wordCount: result.wordCount || 1000,
      imagePrompt: result.imagePrompt,
    };
  } catch (error) {
    console.error("Error generating article:", error);
    throw new Error("Failed to generate article. Please check your API key and try again.");
  }
}

export async function generateImage(
  prompt: string,
  userApiKey?: string
): Promise<{ url: string }> {
  try {
    const client = userApiKey ? new OpenAI({ apiKey: userApiKey }) : openai;
    
    const response = await client.images.generate({
      model: "dall-e-3",
      prompt: prompt,
      n: 1,
      size: "1024x1024",
      quality: "standard",
    });

    return { url: response.data?.[0]?.url || "" };
  } catch (error) {
    console.error("Error generating image:", error);
    throw new Error("Failed to generate image. Please check your API key and try again.");
  }
}
