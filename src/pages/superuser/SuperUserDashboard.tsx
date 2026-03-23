import { useState, useEffect } from "react";
import { SuperUserSidebar } from "@/components/admin/SuperUserSidebar";
import { StatsCard } from "@/components/admin/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Database, Server, Zap, Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";

interface SystemHealth {
  apiLatency: number;
  dbHealth: "healthy" | "warning" | "critical";
  errorRate: number;
  uptime: number;
  activeConnections: number;
  memoryUsage: number;
}

export default function SuperUserDashboard() {
  const [collapsed, setCollapsed] = useState(false);
  const [systemHealth, setSystemHealth] = useState<SystemHealth>({
    apiLatency: 45,
    dbHealth: "healthy",
    errorRate: 0.02,
    uptime: 99.98,
    activeConnections: 127,
    memoryUsage: 68,
  });

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setSystemHealth((prev) => ({
        ...prev,
        apiLatency: Math.max(20, Math.min(200, prev.apiLatency + (Math.random() - 0.5) * 10)),
        activeConnections: Math.max(50, Math.min(300, prev.activeConnections + Math.floor((Math.random() - 0.5) * 20))),
        memoryUsage: Math.max(40, Math.min(95, prev.memoryUsage + (Math.random() - 0.5) * 5)),
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getHealthColor = (health: string) => {
    switch (health) {
      case "healthy":
        return "text-success";
      case "warning":
        return "text-warning";
      case "critical":
        return "text-destructive";
      default:
        return "text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SuperUserSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      <main className={cn("transition-all duration-300", collapsed ? "ml-16" : "ml-64")}>
        <div className="p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">System Health</h1>
            <p className="text-muted-foreground mt-1">
              Real-time monitoring of platform infrastructure
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <StatsCard
              title="API Latency"
              value={`${systemHealth.apiLatency.toFixed(0)}ms`}
              icon={Zap}
            />
            <StatsCard
              title="Uptime"
              value={`${systemHealth.uptime}%`}
              icon={Activity}
            />
            <StatsCard
              title="Error Rate"
              value={`${(systemHealth.errorRate * 100).toFixed(2)}%`}
              icon={AlertTriangle}
            />
            <StatsCard
              title="Active Connections"
              value={systemHealth.activeConnections}
              icon={Server}
            />
          </div>

          {/* Detailed Monitoring */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Database Health */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Database Health
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Connection Pool</span>
                    <span className={cn("text-sm font-medium", getHealthColor(systemHealth.dbHealth))}>
                      {systemHealth.dbHealth.charAt(0).toUpperCase() + systemHealth.dbHealth.slice(1)}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Memory Usage</span>
                      <span>{systemHealth.memoryUsage.toFixed(1)}%</span>
                    </div>
                    <Progress value={systemHealth.memoryUsage} className="h-2" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Query Performance</span>
                    <span className="text-sm font-medium text-success">Optimal</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Replication Status</span>
                    <span className="text-sm font-medium text-success">In Sync</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Service Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  Service Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "Authentication API", status: "operational" },
                    { name: "Storage Service", status: "operational" },
                    { name: "Edge Functions", status: "operational" },
                    { name: "Realtime Service", status: "operational" },
                    { name: "Database API", status: "operational" },
                  ].map((service) => (
                    <div key={service.name} className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">{service.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-success" />
                        <span className="text-sm font-medium text-success capitalize">
                          {service.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent System Events */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Recent System Events
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { time: "2 min ago", event: "Auto-scaling triggered - added 2 instances", type: "info" },
                    { time: "15 min ago", event: "Database backup completed successfully", type: "success" },
                    { time: "1 hour ago", event: "SSL certificate renewed", type: "success" },
                    { time: "3 hours ago", event: "Scheduled maintenance completed", type: "info" },
                    { time: "6 hours ago", event: "Storage optimization complete - freed 2.3GB", type: "success" },
                  ].map((event, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 p-3 rounded-lg bg-muted/50"
                    >
                      <div
                        className={cn(
                          "h-2 w-2 mt-2 rounded-full",
                          event.type === "success" ? "bg-success" :
                          event.type === "warning" ? "bg-warning" :
                          event.type === "error" ? "bg-destructive" :
                          "bg-info"
                        )}
                      />
                      <div className="flex-1">
                        <p className="text-sm text-foreground">{event.event}</p>
                        <p className="text-xs text-muted-foreground">{event.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
