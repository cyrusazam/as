import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import StatsCard from "@/components/dashboard/stats-card";
import RecentArticles from "@/components/dashboard/recent-articles";
import QuickActions from "@/components/dashboard/quick-actions";
import { FileText, CheckCircle, Eye, DollarSign } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: articles } = useQuery({
    queryKey: ["/api/articles"],
  });

  return (
    <div>
      <Header title="Dashboard" />
      
      <div className="p-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total Articles"
            value={statsLoading ? "..." : (stats as any)?.totalArticles?.toString() || "0"}
            icon={FileText}
            trend="+12% from last month"
            color="blue"
            data-testid="card-total-articles"
          />
          <StatsCard
            title="Published"
            value={statsLoading ? "..." : (stats as any)?.published?.toString() || "0"}
            icon={CheckCircle}
            trend="+8% from last month"
            color="green"
            data-testid="card-published"
          />
          <StatsCard
            title="Total Views"
            value={statsLoading ? "..." : (stats as any)?.totalViews?.toLocaleString() || "0"}
            icon={Eye}
            trend="+23% from last month"
            color="purple"
            data-testid="card-total-views"
          />
          <StatsCard
            title="Est. Earnings"
            value={statsLoading ? "..." : `$${(stats as any)?.totalEarnings || "0.00"}`}
            icon={DollarSign}
            trend="+15% from last month"
            color="yellow"
            data-testid="card-earnings"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <RecentArticles articles={(articles as any) || []} />
          <QuickActions />
        </div>
      </div>
    </div>
  );
}
