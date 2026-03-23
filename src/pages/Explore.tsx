import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Book,
  Star,
  GitFork,
  Search,
  Clock,
  Users,
  Flame,
  Sparkles,
  Loader2,
  FolderOpen,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";

interface Repository {
  id: string;
  name: string;
  description: string | null;
  is_private: boolean;
  stars_count: number;
  forks_count: number;
  created_at: string;
  updated_at: string;
  owner?: {
    id: string;
    username: string;
    avatar_url?: string;
  };
}

interface Developer {
  id: string;
  username: string;
  avatar_url?: string;
  repoCount: number;
}

export default function Explore() {
  const [searchQuery, setSearchQuery] = useState("");
  const [timeRange, setTimeRange] = useState("all");
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [repoCount, setRepoCount] = useState(0);
  const [devCount, setDevCount] = useState(0);

  useEffect(() => {
    fetchData();
  }, [timeRange]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Build query based on time range
      let query = supabase
        .from("repositories")
        .select("*")
        .eq("is_private", false)
        .order("stars_count", { ascending: false })
        .limit(10);

      // Apply time filter
      if (timeRange === "today") {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        query = query.gte("created_at", today.toISOString());
      } else if (timeRange === "week") {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        query = query.gte("created_at", weekAgo.toISOString());
      } else if (timeRange === "month") {
        const monthAgo = new Date();
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        query = query.gte("created_at", monthAgo.toISOString());
      }

      const { data: repos, error: repoError } = await query;

      if (repoError) throw repoError;

      // Get owner info for each repo
      if (repos && repos.length > 0) {
        const ownerIds = [...new Set(repos.map((r) => r.owner_id))];
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, username, avatar_url")
          .in("id", ownerIds);

        const reposWithOwners = repos.map((repo) => ({
          ...repo,
          owner: profiles?.find((p) => p.id === repo.owner_id),
        }));

        setRepositories(reposWithOwners);
      } else {
        setRepositories([]);
      }

      // Fetch active developers
      const { data: allProfiles, error: profileError } = await supabase
        .from("profiles")
        .select("id, username, avatar_url")
        .limit(5);

      if (!profileError && allProfiles) {
        // Count repos for each developer
        const devWithCounts = await Promise.all(
          allProfiles.map(async (profile) => {
            const { count } = await supabase
              .from("repositories")
              .select("*", { count: "exact", head: true })
              .eq("owner_id", profile.id);

            return {
              ...profile,
              repoCount: count || 0,
            };
          })
        );

        setDevelopers(devWithCounts);
      }

      // Get total counts
      const { count: totalRepos } = await supabase
        .from("repositories")
        .select("*", { count: "exact", head: true })
        .eq("is_private", false);

      const { count: totalDevs } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });

      setRepoCount(totalRepos || 0);
      setDevCount(totalDevs || 0);
    } catch (error) {
      console.error("Error fetching explore data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter repos based on search
  const filteredRepos = repositories.filter(
    (repo) =>
      repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      repo.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      repo.owner?.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return `${Math.floor(diffInSeconds / 604800)}w ago`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Hero */}
        <div className="text-center mb-12 animate-fade-in">
          <h1 className="text-4xl font-bold mb-4">
            Explore <span className="text-primary">Prakalpa</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Discover repositories and projects from developers on Prakalpa.
          </p>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search repositories or users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 text-lg"
            />
          </div>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3 space-y-8 animate-slide-up">
            {/* Repositories Section */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Flame className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Repositories</h2>
                    <p className="text-sm text-muted-foreground">
                      {repoCount} public repositories on Prakalpa
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={timeRange} onValueChange={setTimeRange}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All time</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">This week</SelectItem>
                      <SelectItem value="month">This month</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : filteredRepos.length === 0 ? (
                <div className="text-center py-12 border border-border rounded-lg bg-card">
                  <FolderOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No repositories found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchQuery
                      ? "Try a different search term"
                      : "Be the first to create a public repository!"}
                  </p>
                  <Link to="/new">
                    <Button variant="hero">Create Repository</Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredRepos.map((repo, index) => (
                    <div
                      key={repo.id}
                      className="p-5 border border-border rounded-lg bg-card hover:border-primary/50 transition-all duration-200"
                    >
                      <div className="flex items-start gap-4">
                        <span className="text-2xl font-bold text-muted-foreground">
                          {index + 1}
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Book className="h-4 w-4 text-muted-foreground" />
                            <Link
                              to={`/profile/${repo.owner?.username}`}
                              className="text-muted-foreground hover:text-foreground"
                            >
                              {repo.owner?.username || "unknown"}
                            </Link>
                            <span className="text-muted-foreground">/</span>
                            <Link
                              to={`/repo/${repo.owner?.username}/${repo.name}`}
                              className="font-semibold text-primary hover:underline"
                            >
                              {repo.name}
                            </Link>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">
                            {repo.description || "No description provided"}
                          </p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4" />
                              {repo.stars_count}
                            </div>
                            <div className="flex items-center gap-1">
                              <GitFork className="h-4 w-4" />
                              {repo.forks_count}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              Updated {formatTimeAgo(repo.updated_at)}
                            </div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          <Star className="h-4 w-4 mr-1" />
                          Star
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6 animate-fade-in">
            {/* Stats */}
            <section className="border border-border rounded-lg p-4 bg-secondary/30">
              <h3 className="font-semibold mb-4">Platform Stats</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{repoCount}</p>
                  <p className="text-sm text-muted-foreground">Repositories</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-primary">{devCount}</p>
                  <p className="text-sm text-muted-foreground">Developers</p>
                </div>
              </div>
            </section>

            {/* Active Developers */}
            <section className="border border-border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <Users className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Developers</h3>
              </div>
              {developers.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No developers yet
                </p>
              ) : (
                <div className="space-y-3">
                  {developers.map((user) => (
                    <Link
                      key={user.id}
                      to={`/profile/${user.username}`}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary transition-colors"
                    >
                      <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-medium">
                        {user.username?.charAt(0).toUpperCase() || "?"}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{user.username}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.repoCount} repos
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Get Started */}
            <section className="border border-border rounded-lg p-4 bg-secondary/30">
              <h3 className="font-semibold mb-2">Start Building</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Create your first repository and share your projects with the
                community.
              </p>
              <Link to="/new">
                <Button variant="hero" className="w-full">
                  Create Repository
                </Button>
              </Link>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
