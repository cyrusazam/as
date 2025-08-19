import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Article } from "@shared/schema";

interface RecentArticlesProps {
  articles: Article[];
}

export default function RecentArticles({ articles }: RecentArticlesProps) {
  const recentArticles = articles.slice(0, 3);

  const getStatusBadge = (status: string) => {
    const variants = {
      published: "default",
      draft: "secondary", 
      scheduled: "outline",
    };
    return (
      <Badge variant={(variants[status as keyof typeof variants] || "secondary") as any}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatDate = (date: string | Date | null) => {
    if (!date) return "";
    const diffTime = Date.now() - new Date(date).getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <Card data-testid="component-recent-articles">
      <CardHeader>
        <CardTitle>Recent Articles</CardTitle>
      </CardHeader>
      <CardContent>
        {recentArticles.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No articles yet. Create your first article!</p>
        ) : (
          <div className="space-y-4">
            {recentArticles.map((article) => (
              <div key={article.id} className="flex items-start space-x-4" data-testid={`recent-article-${article.id}`}>
                <div className="w-16 h-16 bg-gray-200 rounded-lg flex-shrink-0"></div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900" data-testid={`text-article-title-${article.id}`}>
                    {article.title}
                  </h4>
                  <p className="text-sm text-gray-600 mt-1">
                    {article.status === "published" 
                      ? `Published ${formatDate(article.publishedAt)} • ${article.views || 0} views`
                      : `${article.status === "draft" ? "Draft" : "Scheduled"} • Created ${formatDate(article.createdAt)}`
                    }
                  </p>
                  <div className="flex items-center mt-2 space-x-2">
                    {getStatusBadge(article.status)}
                    {article.status === "published" && article.earnings && (
                      <span className="text-xs text-gray-500">${article.earnings} earned</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
