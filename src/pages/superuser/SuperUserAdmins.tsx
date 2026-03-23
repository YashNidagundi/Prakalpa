import { useState, useEffect } from "react";
import { SuperUserSidebar } from "@/components/admin/SuperUserSidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { UserCog, MoreVertical, UserX, UserCheck, Trash2, Plus, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Admin {
  id: string;
  username: string;
  email: string;
  full_name: string | null;
  is_suspended: boolean;
  created_at: string;
  roles: string[];
}

export default function SuperUserAdmins() {
  const [collapsed, setCollapsed] = useState(false);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setIsLoading(true);

    // Get all users with admin or superuser role
    const { data: roles } = await supabase
      .from("user_roles")
      .select("user_id, role")
      .in("role", ["admin", "superuser"]);

    if (!roles || roles.length === 0) {
      setAdmins([]);
      setIsLoading(false);
      return;
    }

    const adminUserIds = [...new Set(roles.map((r) => r.user_id))];

    const { data: profiles } = await supabase
      .from("profiles")
      .select("*")
      .in("id", adminUserIds);

    const adminsWithRoles = (profiles || []).map((profile) => ({
      id: profile.id,
      username: profile.username,
      email: profile.email,
      full_name: profile.full_name,
      is_suspended: profile.is_suspended || false,
      created_at: profile.created_at || "",
      roles: roles.filter((r) => r.user_id === profile.id).map((r) => r.role),
    }));

    setAdmins(adminsWithRoles);
    setIsLoading(false);
  };

  const handleSuspendAdmin = async (userId: string, suspend: boolean) => {
    const { error } = await supabase
      .from("profiles")
      .update({ is_suspended: suspend })
      .eq("id", userId);

    if (error) {
      toast({ title: "Error updating admin", variant: "destructive" });
      return;
    }

    toast({ title: suspend ? "Admin suspended" : "Admin activated" });
    fetchAdmins();

    await supabase.from("audit_logs").insert([{
      action: suspend ? "suspend_admin" : "activate_admin",
      entity_type: "admin",
      entity_id: userId,
    }]);
  };

  const handleRemoveAdminRole = async (userId: string) => {
    if (!confirm("Are you sure you want to remove admin privileges from this user?")) {
      return;
    }

    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("role", "admin");

    if (error) {
      toast({ title: "Error removing admin role", variant: "destructive" });
      return;
    }

    toast({ title: "Admin role removed" });
    fetchAdmins();

    await supabase.from("audit_logs").insert([{
      action: "remove_admin_role",
      entity_type: "admin",
      entity_id: userId,
    }]);
  };

  const handleCreateAdmin = async () => {
    if (!newAdminEmail.trim()) {
      toast({ title: "Please enter an email address", variant: "destructive" });
      return;
    }

    // Find user by email
    const { data: profile } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", newAdminEmail.trim())
      .single();

    if (!profile) {
      toast({ title: "User not found with this email", variant: "destructive" });
      return;
    }

    // Add admin role
    const { error } = await supabase.from("user_roles").insert({
      user_id: profile.id,
      role: "admin",
    });

    if (error) {
      if (error.code === "23505") {
        toast({ title: "User already has admin role", variant: "destructive" });
      } else {
        toast({ title: "Error creating admin", variant: "destructive" });
      }
      return;
    }

    toast({ title: "Admin created successfully" });
    setNewAdminEmail("");
    setDialogOpen(false);
    fetchAdmins();

    await supabase.from("audit_logs").insert([{
      action: "create_admin",
      entity_type: "admin",
      entity_id: profile.id,
    }]);
  };

  return (
    <div className="min-h-screen bg-background">
      <SuperUserSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      <main className={cn("transition-all duration-300", collapsed ? "ml-16" : "ml-64")}>
        <div className="p-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Admin Governance</h1>
              <p className="text-muted-foreground mt-1">
                Manage admin accounts and monitor their actions
              </p>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Admin
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Admin</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label>User Email</Label>
                    <Input
                      type="email"
                      placeholder="user@example.com"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      The user must already have an account
                    </p>
                  </div>
                  <Button onClick={handleCreateAdmin} className="w-full">
                    <Shield className="h-4 w-4 mr-2" />
                    Grant Admin Role
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCog className="h-5 w-5" />
                Admin Accounts ({admins.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Admin</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Roles</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Since</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Loading admins...
                      </TableCell>
                    </TableRow>
                  ) : admins.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No admin accounts found
                      </TableCell>
                    </TableRow>
                  ) : (
                    admins.map((admin) => (
                      <TableRow key={admin.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{admin.username}</p>
                            {admin.full_name && (
                              <p className="text-xs text-muted-foreground">{admin.full_name}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{admin.email}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {admin.roles.map((role) => (
                              <Badge
                                key={role}
                                variant={role === "superuser" ? "default" : "secondary"}
                                className={role === "superuser" ? "bg-gradient-gold" : ""}
                              >
                                {role}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={admin.is_suspended ? "destructive" : "outline"}>
                            {admin.is_suspended ? "Suspended" : "Active"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(admin.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {!admin.roles.includes("superuser") && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {admin.is_suspended ? (
                                  <DropdownMenuItem
                                    onClick={() => handleSuspendAdmin(admin.id, false)}
                                  >
                                    <UserCheck className="h-4 w-4 mr-2" />
                                    Activate Admin
                                  </DropdownMenuItem>
                                ) : (
                                  <DropdownMenuItem
                                    onClick={() => handleSuspendAdmin(admin.id, true)}
                                  >
                                    <UserX className="h-4 w-4 mr-2" />
                                    Suspend Admin
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => handleRemoveAdminRole(admin.id)}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Remove Admin Role
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
