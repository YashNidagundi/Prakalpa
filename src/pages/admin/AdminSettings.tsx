import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Settings, Save, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PlatformSettings {
  max_repo_size_mb: string;
  api_rate_limit: string;
  maintenance_mode: string;
  allow_public_repos: string;
  allow_user_registration: string;
}

export default function AdminSettingsPage() {
  const [collapsed, setCollapsed] = useState(false);
  const [settings, setSettings] = useState<PlatformSettings>({
    max_repo_size_mb: "500",
    api_rate_limit: "1000",
    maintenance_mode: "false",
    allow_public_repos: "true",
    allow_user_registration: "true",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setIsLoading(true);

    const { data, error } = await supabase.from("platform_settings").select("key, value");

    if (!error && data) {
      const settingsMap: Record<string, string> = {};
      data.forEach((row) => {
        settingsMap[row.key] = typeof row.value === "string" ? row.value : JSON.stringify(row.value);
      });
      setSettings((prev) => ({ ...prev, ...settingsMap }));
    }

    setIsLoading(false);
  };

  const handleSave = async () => {
    setIsSaving(true);

    try {
      for (const [key, value] of Object.entries(settings)) {
        await supabase
          .from("platform_settings")
          .update({ value: JSON.stringify(value) })
          .eq("key", key);
      }

      toast({ title: "Settings saved successfully" });

      await supabase.from("audit_logs").insert([{
        action: "update_platform_settings",
        entity_type: "settings",
        details: settings as any,
      }]);
    } catch (error) {
      toast({ title: "Error saving settings", variant: "destructive" });
    }

    setIsSaving(false);
  };

  const updateSetting = (key: keyof PlatformSettings, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      <main className={cn("transition-all duration-300", collapsed ? "ml-16" : "ml-64")}>
        <div className="p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Platform Settings</h1>
              <p className="text-muted-foreground mt-1">
                Configure global platform settings
              </p>
            </div>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save Changes
            </Button>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Repository Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>Repository Settings</CardTitle>
                  <CardDescription>Configure repository-related limits</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>Max Repository Size (MB)</Label>
                    <Input
                      type="number"
                      value={settings.max_repo_size_mb.replace(/"/g, "")}
                      onChange={(e) => updateSetting("max_repo_size_mb", e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Maximum size for individual repositories
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Allow Public Repositories</Label>
                      <p className="text-xs text-muted-foreground">
                        Users can create public repositories
                      </p>
                    </div>
                    <Switch
                      checked={settings.allow_public_repos.replace(/"/g, "") === "true"}
                      onCheckedChange={(checked) =>
                        updateSetting("allow_public_repos", checked.toString())
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {/* API Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>API Settings</CardTitle>
                  <CardDescription>Configure API rate limits</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <Label>API Rate Limit (requests/hour)</Label>
                    <Input
                      type="number"
                      value={settings.api_rate_limit.replace(/"/g, "")}
                      onChange={(e) => updateSetting("api_rate_limit", e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      Maximum API requests per user per hour
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* User Settings */}
              <Card>
                <CardHeader>
                  <CardTitle>User Settings</CardTitle>
                  <CardDescription>Configure user-related settings</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Allow User Registration</Label>
                      <p className="text-xs text-muted-foreground">
                        New users can register accounts
                      </p>
                    </div>
                    <Switch
                      checked={settings.allow_user_registration.replace(/"/g, "") === "true"}
                      onCheckedChange={(checked) =>
                        updateSetting("allow_user_registration", checked.toString())
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Maintenance Mode */}
              <Card>
                <CardHeader>
                  <CardTitle>Maintenance Mode</CardTitle>
                  <CardDescription>Control platform availability</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Enable Maintenance Mode</Label>
                      <p className="text-xs text-muted-foreground">
                        Show maintenance page to all users
                      </p>
                    </div>
                    <Switch
                      checked={settings.maintenance_mode.replace(/"/g, "") === "true"}
                      onCheckedChange={(checked) =>
                        updateSetting("maintenance_mode", checked.toString())
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
