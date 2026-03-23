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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { Search, MoreVertical, UserX, UserCheck, Key, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface User {
  id: string;
  username: string;
  email: string;
  full_name: string | null;
  is_suspended: boolean;
  created_at: string;
  roles: string[];
}

export default function AdminUsers() {
  const [collapsed, setCollapsed] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setIsLoading(true);

    // Fetch profiles
    const { data: profiles, error: profilesError } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (profilesError) {
      toast({ title: "Error fetching users", variant: "destructive" });
      setIsLoading(false);
      return;
    }

    // Fetch roles for all users
    const { data: roles } = await supabase.from("user_roles").select("user_id, role");

    const usersWithRoles = (profiles || []).map((profile) => ({
      id: profile.id,
      username: profile.username,
      email: profile.email,
      full_name: profile.full_name,
      is_suspended: profile.is_suspended || false,
      created_at: profile.created_at || "",
      roles: (roles || [])
        .filter((r) => r.user_id === profile.id)
        .map((r) => r.role),
    }));

    setUsers(usersWithRoles);
    setIsLoading(false);
  };

  const handleSuspendUser = async (userId: string, suspend: boolean) => {
    const { error } = await supabase
      .from("profiles")
      .update({ is_suspended: suspend })
      .eq("id", userId);

    if (error) {
      toast({ title: "Error updating user", variant: "destructive" });
      return;
    }

    toast({ title: suspend ? "User suspended" : "User activated" });
    fetchUsers();

    // Log action
    await supabase.from("audit_logs").insert({
      action: suspend ? "suspend_user" : "activate_user",
      entity_type: "user",
      entity_id: userId,
    });
  };

  const handleAssignAdminRole = async (userId: string) => {
    const { error } = await supabase.from("user_roles").insert({
      user_id: userId,
      role: "admin",
    });

    if (error) {
      if (error.code === "23505") {
        toast({ title: "User already has admin role", variant: "destructive" });
      } else {
        toast({ title: "Error assigning role", variant: "destructive" });
      }
      return;
    }

    toast({ title: "Admin role assigned" });
    fetchUsers();

    await supabase.from("audit_logs").insert({
      action: "assign_admin_role",
      entity_type: "user",
      entity_id: userId,
    });
  };

  const handleRemoveAdminRole = async (userId: string) => {
    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("role", "admin");

    if (error) {
      toast({ title: "Error removing role", variant: "destructive" });
      return;
    }

    toast({ title: "Admin role removed" });
    fetchUsers();

    await supabase.from("audit_logs").insert({
      action: "remove_admin_role",
      entity_type: "user",
      entity_id: userId,
    });
  };

  const filteredUsers = users.filter(
    (user) =>
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      <main className={cn("transition-all duration-300", collapsed ? "ml-16" : "ml-64")}>
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">User Management</h1>
            <p className="text-muted-foreground mt-1">
              Manage users, roles, and permissions
            </p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>All Users ({users.length})</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Roles</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        Loading users...
                      </TableCell>
                    </TableRow>
                  ) : filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No users found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{user.username}</p>
                            {user.full_name && (
                              <p className="text-xs text-muted-foreground">{user.full_name}</p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{user.email}</TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {user.roles.map((role) => (
                              <Badge
                                key={role}
                                variant={role === "admin" || role === "superuser" ? "default" : "secondary"}
                              >
                                {role}
                              </Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.is_suspended ? "destructive" : "outline"}>
                            {user.is_suspended ? "Suspended" : "Active"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(user.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {user.is_suspended ? (
                                <DropdownMenuItem onClick={() => handleSuspendUser(user.id, false)}>
                                  <UserCheck className="h-4 w-4 mr-2" />
                                  Activate User
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleSuspendUser(user.id, true)}>
                                  <UserX className="h-4 w-4 mr-2" />
                                  Suspend User
                                </DropdownMenuItem>
                              )}
                              {user.roles.includes("admin") ? (
                                <DropdownMenuItem onClick={() => handleRemoveAdminRole(user.id)}>
                                  <Shield className="h-4 w-4 mr-2" />
                                  Remove Admin Role
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleAssignAdminRole(user.id)}>
                                  <Shield className="h-4 w-4 mr-2" />
                                  Assign Admin Role
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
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
