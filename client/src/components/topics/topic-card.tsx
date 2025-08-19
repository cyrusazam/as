import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { TrendingUp, TrendingDown, ArrowUp } from "lucide-react";
import type { Topic } from "@shared/schema";

interface TopicCardProps {
  topic: Topic;
}

export default function TopicCard({ topic }: TopicCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const generateMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/articles/generate", {
        topic: topic.title,
        keywords: topic.relatedKeywords?.join(", ") || "",
        length: "medium",
        style: "informative", 
        audience: "general",
        includeImages: true,
        seoOptimization: true,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "Success",
        description: "Article generated successfully! Check your articles.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized", 
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate article",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status?: string) => {
    const variants = {
      hot: { variant: "default" as const, color: "bg-red-100 text-red-800" },
      trending: { variant: "default" as const, color: "bg-orange-100 text-orange-800" },
      rising: { variant: "secondary" as const, color: "bg-blue-100 text-blue-800" },
    };
    
    const config = variants[status as keyof typeof variants] || variants.rising;
    
    return (
      <Badge variant={config.variant} className={config.color}>
        {(status || "rising").charAt(0).toUpperCase() + (status || "rising").slice(1)}
      </Badge>
    );
  };

  const getCompetitionBadge = (competition?: string) => {
    const variants = {
      low: "bg-green-100 text-green-800",
      medium: "bg-yellow-100 text-yellow-800", 
      high: "bg-red-100 text-red-800",
    };
    
    return (
      <Badge className={variants[competition as keyof typeof variants] || variants.medium}>
        {(competition || "medium").charAt(0).toUpperCase() + (competition || "medium").slice(1)}
      </Badge>
    );
  };

  const getSeoColor = (difficulty?: number) => {
    if (!difficulty) return "text-gray-600";
    if (difficulty < 30) return "text-green-600";
    if (difficulty < 60) return "text-orange-600";
    return "text-red-600";
  };

  return (
    <Card data-testid={`topic-card-${topic.id}`}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <h3 className="font-semibold text-gray-900 text-lg" data-testid={`text-topic-title-${topic.id}`}>
            {topic.title}
          </h3>
          {getStatusBadge(topic.status || undefined)}
        </div>
        
        <div className="space-y-3 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Search Volume</span>
            <span className="font-medium" data-testid={`text-search-volume-${topic.id}`}>
              {topic.searchVolume?.toLocaleString() || "N/A"}/month
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Competition</span>
            {getCompetitionBadge(topic.competition || undefined)}
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">SEO Difficulty</span>
            <span className={`font-medium ${getSeoColor(topic.seoDifficulty || undefined)}`}>
              {topic.seoDifficulty || "N/A"}/100
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Trend</span>
            <span className="text-green-600 flex items-center">
              {((topic.trendPercentage || 0) >= 0) ? (
                <ArrowUp className="mr-1 h-3 w-3" />
              ) : (
                <TrendingDown className="mr-1 h-3 w-3" />
              )}
              {(topic.trendPercentage || 0) >= 0 ? "+" : ""}{topic.trendPercentage || 0}%
            </span>
          </div>
        </div>
        
        {topic.relatedKeywords && topic.relatedKeywords.length > 0 && (
          <div className="space-y-2 mb-6">
            <h4 className="text-sm font-medium text-gray-900">Related Keywords</h4>
            <div className="flex flex-wrap gap-2">
              {topic.relatedKeywords.slice(0, 3).map((keyword, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {keyword}
                </Badge>
              ))}
            </div>
          </div>
        )}
        
        <Button 
          className="w-full"
          onClick={() => generateMutation.mutate()}
          disabled={generateMutation.isPending}
          data-testid={`button-generate-${topic.id}`}
        >
          {generateMutation.isPending ? "Generating..." : "Generate Article"}
        </Button>
      </CardContent>
    </Card>
  );
}
