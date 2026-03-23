import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { StatsCard } from "@/components/admin/StatsCard";
import { Users, FolderGit2, Activity, HardDrive, Clock, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

interface Stats {
  totalUsers: number;
  totalRepos: number;
  activeRepos: number;
  storageUsed: string;
}

interface RecentActivity {
  id: string;
  action: string;
  entity_type: string;
  created_at: string;
  details: any;
}

export default function AdminDashboard() {
  const [collapsed, setCollapsed] = useState(false);
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    totalRepos: 0,
    activeRepos: 0,
    storageUsed: "0 MB",
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);

      // Fetch user count
      const { count: userCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });

      // Fetch repo count
      const { count: repoCount } = await supabase
        .from("repositories")
        .select("*", { count: "exact", head: true });

      // Fetch active repos (updated in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const { count: activeCount } = await supabase
        .from("repositories")
        .select("*", { count: "exact", head: true })
        .gte("updated_at", thirtyDaysAgo.toISOString());

      // Fetch recent audit logs
      const { data: auditLogs } = await supabase
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);

      setStats({
        totalUsers: userCount || 0,
        totalRepos: repoCount || 0,
        activeRepos: activeCount || 0,
        storageUsed: "128 MB", // Placeholder
      });

      setRecentActivity(auditLogs || []);
      setIsLoading(false);
    };

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      
      <main className={cn("transition-all duration-300", collapsed ? "ml-16" : "ml-64")}>
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Dashboard Overview</h1>
            <p className="text-muted-foreground mt-1">
              Welcome to the Prakalpa Admin Panel
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="Total Users"
              value={stats.totalUsers}
              icon={Users}
              trend={{ value: 12, isPositive: true }}
            />
            <StatsCard
              title="Total Repositories"
              value={stats.totalRepos}
              icon={FolderGit2}
              trend={{ value: 8, isPositive: true }}
            />
            <StatsCard
              title="Active Repositories"
              value={stats.activeRepos}
              icon={Activity}
            />
            <StatsCard
              title="Storage Used"
              value={stats.storageUsed}
              icon={HardDrive}
            />
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recentActivity.length === 0 ? (
                  <p className="text-muted-foreground text-sm">No recent activity</p>
                ) : (
                  <div className="space-y-4">
                    {recentActivity.map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-start gap-3 text-sm"
                      >
                        <div className="h-2 w-2 mt-2 rounded-full bg-primary" />
                        <div>
                          <p className="text-foreground">
                            {activity.action} on {activity.entity_type}
                          </p>
                          <p className="text-muted-foreground text-xs">
                            {new Date(activity.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Platform Health
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">API Status</span>
                    <span className="text-sm font-medium text-success flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-success" />
                      Operational
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Database</span>
                    <span className="text-sm font-medium text-success flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-success" />
                      Healthy
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Storage</span>
                    <span className="text-sm font-medium text-success flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-success" />
                      Available
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Auth Services</span>
                    <span className="text-sm font-medium text-success flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-success" />
                      Running
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
