import { useState } from "react";
import { SuperUserSidebar } from "@/components/admin/SuperUserSidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Server, HardDrive, Cloud, AlertTriangle, Download, RefreshCw, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

export default function SuperUserInfrastructure() {
  const [collapsed, setCollapsed] = useState(false);
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [isBackingUp, setIsBackingUp] = useState(false);
  const { toast } = useToast();

  const handleBackup = async () => {
    setIsBackingUp(true);
    
    // Simulate backup process
    await new Promise((resolve) => setTimeout(resolve, 3000));
    
    toast({ title: "Backup initiated", description: "Full system backup has been started" });
    
    await supabase.from("audit_logs").insert([{
      action: "initiate_backup",
      entity_type: "infrastructure",
    }]);
    
    setIsBackingUp(false);
  };

  const handleMaintenanceToggle = async (enabled: boolean) => {
    setMaintenanceMode(enabled);
    
    await supabase
      .from("platform_settings")
      .update({ value: JSON.stringify(enabled.toString()) })
      .eq("key", "maintenance_mode");
    
    toast({ 
      title: enabled ? "Maintenance mode enabled" : "Maintenance mode disabled",
      description: enabled ? "Users will see maintenance page" : "Platform is now accessible"
    });
    
    await supabase.from("audit_logs").insert([{
      action: enabled ? "enable_maintenance" : "disable_maintenance",
      entity_type: "infrastructure",
    }]);
  };

  return (
    <div className="min-h-screen bg-background">
      <SuperUserSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      <main className={cn("transition-all duration-300", collapsed ? "ml-16" : "ml-64")}>
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Infrastructure Control</h1>
            <p className="text-muted-foreground mt-1">
              Manage system infrastructure and storage
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Storage Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HardDrive className="h-5 w-5" />
                  Storage Overview
                </CardTitle>
                <CardDescription>Google Cloud Storage status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      <Cloud className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-medium">Primary Storage</p>
                        <p className="text-sm text-muted-foreground">Google Cloud Storage</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-success border-success">
                      Connected
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-muted/50">
                      <p className="text-sm text-muted-foreground">Total Storage</p>
                      <p className="text-2xl font-bold">500 GB</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted/50">
                      <p className="text-sm text-muted-foreground">Used</p>
                      <p className="text-2xl font-bold">128 GB</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Backup & Restore */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Backup & Restore
                </CardTitle>
                <CardDescription>System backup management</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-medium">Last Backup</p>
                      <Badge variant="outline">Completed</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      December 24, 2025 at 3:00 AM
                    </p>
                  </div>
                  
                  <div className="flex gap-3">
                    <Button onClick={handleBackup} disabled={isBackingUp} className="flex-1">
                      {isBackingUp ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Backing up...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 mr-2" />
                          Start Backup
                        </>
                      )}
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Restore
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Maintenance Mode */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Maintenance Mode
                </CardTitle>
                <CardDescription>Control platform availability</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 rounded-lg bg-muted/50">
                    <div className="space-y-0.5">
                      <Label>Enable Maintenance Mode</Label>
                      <p className="text-xs text-muted-foreground">
                        All users will see a maintenance page
                      </p>
                    </div>
                    <Switch
                      checked={maintenanceMode}
                      onCheckedChange={handleMaintenanceToggle}
                    />
                  </div>
                  
                  {maintenanceMode && (
                    <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-5 w-5 text-warning mt-0.5" />
                        <div>
                          <p className="font-medium text-warning">Maintenance Active</p>
                          <p className="text-sm text-muted-foreground">
                            The platform is currently in maintenance mode. Only super users can access.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Server Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  Server Configuration
                </CardTitle>
                <CardDescription>Infrastructure settings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { label: "Region", value: "us-central1" },
                    { label: "Instance Type", value: "Cloud Run" },
                    { label: "Database", value: "PostgreSQL 15" },
                    { label: "CDN", value: "Enabled" },
                    { label: "SSL/TLS", value: "TLS 1.3" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <span className="text-sm text-muted-foreground">{item.label}</span>
                      <span className="text-sm font-medium">{item.value}</span>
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
