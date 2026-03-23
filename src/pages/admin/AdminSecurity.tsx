import { useState, useEffect } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Shield, AlertTriangle, Ban, Check, X, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

interface LoginAttempt {
  id: string;
  email: string;
  success: boolean;
  ip_address: string | null;
  created_at: string;
}

interface BlockedIP {
  id: string;
  ip_address: string;
  reason: string | null;
  blocked_at: string;
  expires_at: string | null;
}

export default function AdminSecurity() {
  const [collapsed, setCollapsed] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState<LoginAttempt[]>([]);
  const [blockedIPs, setBlockedIPs] = useState<BlockedIP[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newIP, setNewIP] = useState("");
  const [newReason, setNewReason] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const fetchSecurityData = async () => {
    setIsLoading(true);

    // Fetch login attempts
    const { data: attempts } = await supabase
      .from("login_attempts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    // Fetch blocked IPs
    const { data: blocked } = await supabase
      .from("blocked_ips")
      .select("*")
      .order("blocked_at", { ascending: false });

    setLoginAttempts(attempts || []);
    setBlockedIPs(blocked || []);
    setIsLoading(false);
  };

  const handleBlockIP = async () => {
    if (!newIP.trim()) {
      toast({ title: "Please enter an IP address", variant: "destructive" });
      return;
    }

    const { error } = await supabase.from("blocked_ips").insert({
      ip_address: newIP.trim(),
      reason: newReason.trim() || null,
    });

    if (error) {
      if (error.code === "23505") {
        toast({ title: "IP already blocked", variant: "destructive" });
      } else {
        toast({ title: "Error blocking IP", variant: "destructive" });
      }
      return;
    }

    toast({ title: "IP blocked successfully" });
    setNewIP("");
    setNewReason("");
    setDialogOpen(false);
    fetchSecurityData();

    await supabase.from("audit_logs").insert({
      action: "block_ip",
      entity_type: "security",
      details: { ip_address: newIP.trim() },
    });
  };

  const handleUnblockIP = async (id: string, ip: string) => {
    const { error } = await supabase.from("blocked_ips").delete().eq("id", id);

    if (error) {
      toast({ title: "Error unblocking IP", variant: "destructive" });
      return;
    }

    toast({ title: "IP unblocked" });
    fetchSecurityData();

    await supabase.from("audit_logs").insert({
      action: "unblock_ip",
      entity_type: "security",
      details: { ip_address: ip },
    });
  };

  const failedAttempts = loginAttempts.filter((a) => !a.success).length;
  const successfulAttempts = loginAttempts.filter((a) => a.success).length;

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      <main className={cn("transition-all duration-300", collapsed ? "ml-16" : "ml-64")}>
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Security Monitoring</h1>
            <p className="text-muted-foreground mt-1">
              Monitor login attempts and manage IP blocking
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-success/10 flex items-center justify-center">
                    <Check className="h-6 w-6 text-success" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Successful Logins</p>
                    <p className="text-2xl font-bold">{successfulAttempts}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-destructive/10 flex items-center justify-center">
                    <X className="h-6 w-6 text-destructive" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Failed Attempts</p>
                    <p className="text-2xl font-bold">{failedAttempts}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-lg bg-warning/10 flex items-center justify-center">
                    <Ban className="h-6 w-6 text-warning" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Blocked IPs</p>
                    <p className="text-2xl font-bold">{blockedIPs.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Login Attempts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Recent Login Attempts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {loginAttempts.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No login attempts recorded</p>
                  ) : (
                    loginAttempts.map((attempt) => (
                      <div
                        key={attempt.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                      >
                        <div>
                          <p className="text-sm font-medium">{attempt.email}</p>
                          <p className="text-xs text-muted-foreground">
                            {attempt.ip_address || "Unknown IP"} •{" "}
                            {new Date(attempt.created_at).toLocaleString()}
                          </p>
                        </div>
                        <Badge variant={attempt.success ? "outline" : "destructive"}>
                          {attempt.success ? "Success" : "Failed"}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Blocked IPs */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Ban className="h-5 w-5" />
                    Blocked IPs
                  </CardTitle>
                  <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm">
                        <Plus className="h-4 w-4 mr-1" />
                        Block IP
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Block IP Address</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 pt-4">
                        <div className="space-y-2">
                          <Label>IP Address</Label>
                          <Input
                            placeholder="192.168.1.1"
                            value={newIP}
                            onChange={(e) => setNewIP(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Reason (optional)</Label>
                          <Input
                            placeholder="Suspicious activity"
                            value={newReason}
                            onChange={(e) => setNewReason(e.target.value)}
                          />
                        </div>
                        <Button onClick={handleBlockIP} className="w-full">
                          Block IP
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {blockedIPs.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No blocked IPs</p>
                  ) : (
                    blockedIPs.map((blocked) => (
                      <div
                        key={blocked.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                      >
                        <div>
                          <p className="text-sm font-medium font-mono">{blocked.ip_address}</p>
                          <p className="text-xs text-muted-foreground">
                            {blocked.reason || "No reason provided"} •{" "}
                            {new Date(blocked.blocked_at).toLocaleDateString()}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleUnblockIP(blocked.id, blocked.ip_address)}
                        >
                          Unblock
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
