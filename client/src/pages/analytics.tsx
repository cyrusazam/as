import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import StatsCard from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, BookOpen, Clock, DollarSign, Download, TrendingUp } from "lucide-react";

export default function Analytics() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: articles } = useQuery({
    queryKey: ["/api/articles"],
  });

  // Get top performing articles
  const topArticles = ((articles as any) || [])
    .filter((article: any) => article.status === "published")
    .sort((a: any, b: any) => (b.views || 0) - (a.views || 0))
    .slice(0, 5);

  return (
    <div>
      <Header title="Analytics" />
      
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Analytics Dashboard</h2>
            <p className="text-gray-600">Track your content performance and earnings</p>
          </div>

          {/* Time Filter */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex space-x-4">
              <Button variant="default">Last 30 Days</Button>
              <Button variant="outline">Last 90 Days</Button>
              <Button variant="outline">This Year</Button>
            </div>
            <Button variant="outline" data-testid="button-export-data">
              <Download className="mr-2 h-4 w-4" />
              Export Data
            </Button>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Views"
              value={isLoading ? "..." : (stats as any)?.totalViews?.toLocaleString() || "0"}
              icon={Eye}
              trend="+12% from last month"
              color="blue"
              data-testid="card-analytics-views"
            />
            <StatsCard
              title="Total Reads"
              value={isLoading ? "..." : Math.round(((stats as any)?.totalViews || 0) * 0.63).toLocaleString()}
              icon={BookOpen}
              trend="+8% from last month"
              color="green"
              data-testid="card-analytics-reads"
            />
            <StatsCard
              title="Avg. Read Time"
              value="3.2m"
              icon={Clock}
              trend="+5% from last month"
              color="purple"
              data-testid="card-analytics-read-time"
            />
            <StatsCard
              title="Total Earnings"
              value={isLoading ? "..." : `$${(stats as any)?.totalEarnings || "0.00"}`}
              icon={DollarSign}
              trend="+18% from last month"
              color="yellow"
              data-testid="card-analytics-earnings"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Performance Chart Placeholder */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Over Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Performance chart will be rendered here</p>
                    <p className="text-sm text-gray-500">Integration with Chart.js or similar library</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Top Performing Articles */}
            <Card>
              <CardHeader>
                <CardTitle>Top Performing Articles</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                      </div>
                    ))}
                  </div>
                ) : topArticles.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No published articles yet</p>
                ) : (
                  <div className="space-y-4">
                    {topArticles.map((article: any, index: number) => (
                      <div key={article.id} className="flex items-start justify-between" data-testid={`article-${article.id}`}>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{article.title}</h4>
                          <div className="flex items-center space-x-4 mt-1 text-sm text-gray-600">
                            <span>
                              <Eye className="inline w-3 h-3 mr-1" />
                              {article.views?.toLocaleString() || 0} views
                            </span>
                            <span>
                              <DollarSign className="inline w-3 h-3 mr-1" />
                              ${article.earnings || "0.00"}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-green-600">#{index + 1}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
