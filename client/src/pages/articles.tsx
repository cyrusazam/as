import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Trash2, Plus, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import type { Article } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

export default function Articles() {
  const [statusFilter, setStatusFilter] = useState("All Articles");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: articles, isLoading } = useQuery({
    queryKey: ["/api/articles"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (articleId: string) => {
      await apiRequest("DELETE", `/api/articles/${articleId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/articles"] });
      toast({
        title: "Success",
        description: "Article deleted successfully",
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
        description: "Failed to delete article",
        variant: "destructive",
      });
    },
  });

  const filteredArticles = ((articles as any) || []).filter((article: Article) => {
    if (statusFilter === "All Articles") return true;
    return article.status === statusFilter.toLowerCase();
  }) || [];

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
    if (!date) return "-";
    return new Date(date).toLocaleDateString();
  };

  return (
    <div>
      <Header title="My Articles" />
      
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">My Articles</h2>
              <p className="text-gray-600">Manage your published and draft articles</p>
            </div>
            <div className="flex space-x-4">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All Articles">All Articles</SelectItem>
                  <SelectItem value="Published">Published</SelectItem>
                  <SelectItem value="Draft">Drafts</SelectItem>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                </SelectContent>
              </Select>
              <Button data-testid="button-new-article">
                <Plus className="mr-2 h-4 w-4" />
                New Article
              </Button>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-8 space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-4 animate-pulse">
                      <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredArticles.length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-gray-500 mb-4">No articles found.</p>
                  <Button variant="outline">Create your first article</Button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b border-gray-200">
                      <tr>
                        <th className="text-left py-4 px-6 font-medium text-gray-900">Article</th>
                        <th className="text-left py-4 px-6 font-medium text-gray-900">Status</th>
                        <th className="text-left py-4 px-6 font-medium text-gray-900">Views</th>
                        <th className="text-left py-4 px-6 font-medium text-gray-900">Earnings</th>
                        <th className="text-left py-4 px-6 font-medium text-gray-900">Date</th>
                        <th className="text-left py-4 px-6 font-medium text-gray-900">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredArticles.map((article: Article) => (
                        <tr key={article.id} className="hover:bg-gray-50" data-testid={`row-article-${article.id}`}>
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 bg-gray-200 rounded-lg flex-shrink-0"></div>
                              <div>
                                <h4 className="font-medium text-gray-900" data-testid={`text-title-${article.id}`}>
                                  {article.title}
                                </h4>
                                <p className="text-sm text-gray-600">
                                  {article.category} • {article.wordCount} words
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            {getStatusBadge(article.status)}
                          </td>
                          <td className="py-4 px-6 text-gray-900" data-testid={`text-views-${article.id}`}>
                            {article.views?.toLocaleString() || "-"}
                          </td>
                          <td className="py-4 px-6 text-gray-900" data-testid={`text-earnings-${article.id}`}>
                            ${article.earnings || "0.00"}
                          </td>
                          <td className="py-4 px-6 text-gray-600">
                            {formatDate(article.publishedAt || article.createdAt)}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex space-x-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                data-testid={`button-view-${article.id}`}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                data-testid={`button-edit-${article.id}`}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              {article.status === "draft" && (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  data-testid={`button-publish-${article.id}`}
                                >
                                  <Send className="h-4 w-4" />
                                </Button>
                              )}
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => deleteMutation.mutate(article.id)}
                                disabled={deleteMutation.isPending}
                                data-testid={`button-delete-${article.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
