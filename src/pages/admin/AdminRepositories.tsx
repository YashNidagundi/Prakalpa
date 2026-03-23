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
import { Search, MoreVertical, Eye, EyeOff, Archive, Trash2, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Repository {
  id: string;
  name: string;
  description: string | null;
  owner_id: string;
  owner_username: string;
  is_private: boolean;
  is_archived: boolean;
  stars_count: number;
  created_at: string;
}

export default function AdminRepositories() {
  const [collapsed, setCollapsed] = useState(false);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchRepositories();
  }, []);

  const fetchRepositories = async () => {
    setIsLoading(true);

    const { data: repos, error } = await supabase
      .from("repositories")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({ title: "Error fetching repositories", variant: "destructive" });
      setIsLoading(false);
      return;
    }

    // Fetch owner usernames
    const ownerIds = [...new Set((repos || []).map((r) => r.owner_id))];
    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, username")
      .in("id", ownerIds);

    const profileMap = new Map((profiles || []).map((p) => [p.id, p.username]));

    const reposWithOwners = (repos || []).map((repo) => ({
      ...repo,
      owner_username: profileMap.get(repo.owner_id) || "Unknown",
      is_archived: repo.is_archived || false,
    }));

    setRepositories(reposWithOwners);
    setIsLoading(false);
  };

  const handleToggleVisibility = async (repoId: string, isPrivate: boolean) => {
    const { error } = await supabase
      .from("repositories")
      .update({ is_private: !isPrivate })
      .eq("id", repoId);

    if (error) {
      toast({ title: "Error updating repository", variant: "destructive" });
      return;
    }

    toast({ title: `Repository is now ${isPrivate ? "public" : "private"}` });
    fetchRepositories();

    await supabase.from("audit_logs").insert({
      action: isPrivate ? "make_repo_public" : "make_repo_private",
      entity_type: "repository",
      entity_id: repoId,
    });
  };

  const handleArchiveRepository = async (repoId: string, archive: boolean) => {
    const { error } = await supabase
      .from("repositories")
      .update({ is_archived: archive })
      .eq("id", repoId);

    if (error) {
      toast({ title: "Error updating repository", variant: "destructive" });
      return;
    }

    toast({ title: archive ? "Repository archived" : "Repository unarchived" });
    fetchRepositories();

    await supabase.from("audit_logs").insert({
      action: archive ? "archive_repo" : "unarchive_repo",
      entity_type: "repository",
      entity_id: repoId,
    });
  };

  const handleDeleteRepository = async (repoId: string) => {
    if (!confirm("Are you sure you want to delete this repository? This action cannot be undone.")) {
      return;
    }

    const { error } = await supabase.from("repositories").delete().eq("id", repoId);

    if (error) {
      toast({ title: "Error deleting repository", variant: "destructive" });
      return;
    }

    toast({ title: "Repository deleted" });
    fetchRepositories();

    await supabase.from("audit_logs").insert({
      action: "delete_repo",
      entity_type: "repository",
      entity_id: repoId,
    });
  };

  const filteredRepositories = repositories.filter(
    (repo) =>
      repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      repo.owner_username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />

      <main className={cn("transition-all duration-300", collapsed ? "ml-16" : "ml-64")}>
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground">Repository Management</h1>
            <p className="text-muted-foreground mt-1">
              Manage all repositories on the platform
            </p>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>All Repositories ({repositories.length})</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search repositories..."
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
                    <TableHead>Repository</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Visibility</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Stars</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="w-10"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8">
                        Loading repositories...
                      </TableCell>
                    </TableRow>
                  ) : filteredRepositories.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No repositories found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRepositories.map((repo) => (
                      <TableRow key={repo.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{repo.name}</p>
                            {repo.description && (
                              <p className="text-xs text-muted-foreground truncate max-w-xs">
                                {repo.description}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {repo.owner_username}
                        </TableCell>
                        <TableCell>
                          <Badge variant={repo.is_private ? "secondary" : "outline"}>
                            {repo.is_private ? "Private" : "Public"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={repo.is_archived ? "destructive" : "outline"}>
                            {repo.is_archived ? "Archived" : "Active"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Star className="h-4 w-4" />
                            {repo.stars_count || 0}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(repo.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleToggleVisibility(repo.id, repo.is_private)}
                              >
                                {repo.is_private ? (
                                  <>
                                    <Eye className="h-4 w-4 mr-2" />
                                    Make Public
                                  </>
                                ) : (
                                  <>
                                    <EyeOff className="h-4 w-4 mr-2" />
                                    Make Private
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleArchiveRepository(repo.id, !repo.is_archived)}
                              >
                                <Archive className="h-4 w-4 mr-2" />
                                {repo.is_archived ? "Unarchive" : "Archive"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive"
                                onClick={() => handleDeleteRepository(repo.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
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
