import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Book,
  Star,
  GitFork,
  Search,
  Plus,
  Filter,
  SortAsc,
  Lock,
  Globe,
  Clock,
  Loader2,
  Flame,
  Compass,
  TrendingUp,
  Sparkles,
  Users,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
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
  owner_id: string;
}

interface PublicProfile {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
}

interface TrendingRepo extends Repository {
  owner?: PublicProfile;
}

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("updated");
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [trendingRepos, setTrendingRepos] = useState<TrendingRepo[]>([]);
  const [recentRepos, setRecentRepos] = useState<TrendingRepo[]>([]);
  const [activeTab, setActiveTab] = useState<"home" | "repositories">("home");
  const [isLoading, setIsLoading] = useState(true);
  const [isTrendingLoading, setIsTrendingLoading] = useState(true);
  const { user, profile } = useAuth();

  useEffect(() => {
    async function fetchRepositories() {
      if (!user) return;

      setIsLoading(true);
      const { data, error } = await supabase
        .from("repositories")
        .select("*")
        .eq("owner_id", user.uid)
        .order("updated_at", { ascending: false });

      if (!error && data) {
        setRepositories(data);
      }
      setIsLoading(false);
    }

    fetchRepositories();
  }, [user]);

  useEffect(() => {
    async function fetchExploreData() {
      setIsTrendingLoading(true);

      // Fetch trending repos (most starred public repos)
      const { data: trending, error: trendingError } = await supabase
        .from("repositories")
        .select("*")
        .eq("is_private", false)
        .order("stars_count", { ascending: false })
        .limit(5);

      // Fetch recent repos (recently updated public repos)
      const { data: recent, error: recentError } = await supabase
        .from("repositories")
        .select("*")
        .eq("is_private", false)
        .order("updated_at", { ascending: false })
        .limit(5);

      if (!trendingError && trending) {
        // Fetch owner profiles for trending repos
        const ownerIds = [...new Set(trending.map((r) => r.owner_id))];
        const { data: profiles } = await supabase
          .from("public_profiles")
          .select("*")
          .in("id", ownerIds);

        const trendingWithOwners = trending.map((repo) => ({
          ...repo,
          owner: profiles?.find((p) => p.id === repo.owner_id),
        }));
        setTrendingRepos(trendingWithOwners);
      }

      if (!recentError && recent) {
        // Fetch owner profiles for recent repos
        const ownerIds = [...new Set(recent.map((r) => r.owner_id))];
        const { data: profiles } = await supabase
          .from("public_profiles")
          .select("*")
          .in("id", ownerIds);

        const recentWithOwners = recent.map((repo) => ({
          ...repo,
          owner: profiles?.find((p) => p.id === repo.owner_id),
        }));
        setRecentRepos(recentWithOwners);
      }

      setIsTrendingLoading(false);
    }

    fetchExploreData();
  }, []);

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} days ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 604800)} weeks ago`;
    return `${Math.floor(diffInSeconds / 2592000)} months ago`;
  };

  const filteredRepos = repositories.filter((repo) => {
    const matchesSearch =
      repo.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (repo.description?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

    if (filter === "public") return matchesSearch && !repo.is_private;
    if (filter === "private") return matchesSearch && repo.is_private;
    return matchesSearch;
  });

  const sortedRepos = [...filteredRepos].sort((a, b) => {
    if (sort === "name") return a.name.localeCompare(b.name);
    if (sort === "stars") return b.stars_count - a.stars_count;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });

  const topics = [
    { name: "machine-learning", color: "bg-blue-500" },
    { name: "web-development", color: "bg-green-500" },
    { name: "devops", color: "bg-purple-500" },
    { name: "mobile", color: "bg-orange-500" },
    { name: "security", color: "bg-red-500" },
    { name: "data-science", color: "bg-cyan-500" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left Sidebar - Navigation & Quick Actions */}
          <div className="lg:col-span-3 space-y-6">
            {/* User Info Card */}
            <div className="border border-border rounded-lg p-4 bg-card">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-lg font-bold">
                  {profile?.username?.charAt(0).toUpperCase() || "U"}
                </div>
                <div>
                  <p className="font-semibold">{profile?.full_name || profile?.username}</p>
                  <p className="text-sm text-muted-foreground">@{profile?.username}</p>
                </div>
              </div>
              <Link to="/new">
                <Button variant="hero" className="w-full gap-2">
                  <Plus className="h-4 w-4" />
                  New repository
                </Button>
              </Link>
            </div>

            {/* Navigation Tabs */}
            <div className="border border-border rounded-lg overflow-hidden">
              <button
                onClick={() => setActiveTab("home")}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${activeTab === "home"
                    ? "bg-primary/10 text-primary border-l-2 border-primary"
                    : "hover:bg-secondary"
                  }`}
              >
                <Compass className="h-5 w-5" />
                <span className="font-medium">Home</span>
              </button>
              <button
                onClick={() => setActiveTab("repositories")}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${activeTab === "repositories"
                    ? "bg-primary/10 text-primary border-l-2 border-primary"
                    : "hover:bg-secondary"
                  }`}
              >
                <Book className="h-5 w-5" />
                <span className="font-medium">Your repositories</span>
                <Badge variant="secondary" className="ml-auto">
                  {repositories.length}
                </Badge>
              </button>
            </div>

            {/* Your Repositories Quick List */}
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm">Your repositories</h3>
                <Link to="/new" className="text-xs text-primary hover:underline">
                  New
                </Link>
              </div>
              <div className="relative mb-3">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
                <Input
                  placeholder="Find a repository..."
                  className="h-8 text-xs pl-7"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {repositories.slice(0, 5).map((repo) => (
                  <Link
                    key={repo.id}
                    to={`/repo/${profile?.username || "user"}/${repo.name}`}
                    className="flex items-center gap-2 px-2 py-1.5 rounded hover:bg-secondary text-sm"
                  >
                    <div className="h-4 w-4 rounded bg-primary/20 flex items-center justify-center text-[10px] font-bold">
                      {repo.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="truncate">{profile?.username}/{repo.name}</span>
                    {repo.is_private && <Lock className="h-3 w-3 text-muted-foreground ml-auto" />}
                  </Link>
                ))}
                {repositories.length === 0 && !isLoading && (
                  <p className="text-xs text-muted-foreground text-center py-2">
                    No repositories yet
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-6 space-y-6">
            {activeTab === "home" && (
              <>
                {/* Explore Section */}
                <div className="border border-border rounded-lg overflow-hidden">
                  <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-4 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Flame className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h2 className="text-lg font-bold">Explore repositories</h2>
                        <p className="text-sm text-muted-foreground">
                          Discover what the community is building
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Trending Repos */}
                  <div className="p-4">
                    <div className="flex items-center gap-2 mb-4">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      <h3 className="font-semibold">Trending today</h3>
                    </div>

                    {isTrendingLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    ) : trendingRepos.length > 0 ? (
                      <div className="space-y-3">
                        {trendingRepos.map((repo, index) => (
                          <Link
                            key={repo.id}
                            to={`/repo/${repo.owner?.username || "user"}/${repo.name}`}
                            className="block"
                          >
                            <div className="flex items-start gap-3 p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-secondary/30 transition-all">
                              <span className="text-lg font-bold text-muted-foreground w-6">
                                {index + 1}
                              </span>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <Book className="h-4 w-4 text-muted-foreground" />
                                  <span className="text-muted-foreground text-sm">
                                    {repo.owner?.username || "user"}
                                  </span>
                                  <span className="text-muted-foreground">/</span>
                                  <span className="font-semibold text-primary truncate">
                                    {repo.name}
                                  </span>
                                </div>
                                {repo.description && (
                                  <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                                    {repo.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Star className="h-3 w-3" />
                                    {repo.stars_count}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <GitFork className="h-3 w-3" />
                                    {repo.forks_count}
                                  </div>
                                </div>
                              </div>
                              <Button variant="outline" size="sm" onClick={(e) => e.preventDefault()}>
                                <Star className="h-3 w-3 mr-1" />
                                Star
                              </Button>
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <Compass className="h-10 w-10 mx-auto mb-2 opacity-50" />
                        <p className="text-sm">No public repositories yet</p>
                        <p className="text-xs">Be the first to create one!</p>
                      </div>
                    )}
                  </div>

                  {/* Recently Updated */}
                  <div className="p-4 border-t border-border">
                    <div className="flex items-center gap-2 mb-4">
                      <Clock className="h-4 w-4 text-primary" />
                      <h3 className="font-semibold">Recently updated</h3>
                    </div>

                    {isTrendingLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="h-6 w-6 animate-spin text-primary" />
                      </div>
                    ) : recentRepos.length > 0 ? (
                      <div className="space-y-2">
                        {recentRepos.map((repo) => (
                          <Link
                            key={repo.id}
                            to={`/repo/${repo.owner?.username || "user"}/${repo.name}`}
                            className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary transition-colors"
                          >
                            <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center text-xs font-bold">
                              {repo.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">
                                {repo.owner?.username}/{repo.name}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Updated {formatTimeAgo(repo.updated_at)}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Star className="h-3 w-3" />
                              {repo.stars_count}
                            </div>
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        No recent activity
                      </p>
                    )}
                  </div>

                  {/* Explore More Link */}
                  <div className="p-4 border-t border-border bg-secondary/30">
                    <Link to="/explore">
                      <Button variant="outline" className="w-full gap-2">
                        <Compass className="h-4 w-4" />
                        Explore more repositories
                      </Button>
                    </Link>
                  </div>
                </div>
              </>
            )}

            {activeTab === "repositories" && (
              <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold mb-1">
                      {profile?.username ? `${profile.username}'s Repositories` : "Repositories"}
                    </h1>
                    <p className="text-muted-foreground">
                      {repositories.length} {repositories.length === 1 ? "repository" : "repositories"}
                    </p>
                  </div>
                  <Link to="/new">
                    <Button variant="hero" className="gap-2">
                      <Plus className="h-4 w-4" />
                      New repository
                    </Button>
                  </Link>
                </div>

                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Find a repository..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Select value={filter} onValueChange={setFilter}>
                      <SelectTrigger className="w-32">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All</SelectItem>
                        <SelectItem value="public">Public</SelectItem>
                        <SelectItem value="private">Private</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={sort} onValueChange={setSort}>
                      <SelectTrigger className="w-36">
                        <SortAsc className="h-4 w-4 mr-2" />
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="updated">Last updated</SelectItem>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="stars">Stars</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Loading State */}
                {isLoading && (
                  <div className="flex items-center justify-center py-16">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                )}

                {/* Repository List */}
                {!isLoading && sortedRepos.length > 0 && (
                  <div className="space-y-4">
                    {sortedRepos.map((repo, index) => (
                      <Link
                        key={repo.id}
                        to={`/repo/${profile?.username || "user"}/${repo.name}`}
                        className="block"
                      >
                        <div
                          className="p-5 border border-border rounded-lg bg-card hover:border-primary/50 transition-all duration-200 animate-slide-up"
                          style={{ animationDelay: `${index * 0.05}s` }}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <Book className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                                <h3 className="font-semibold text-primary hover:underline truncate">
                                  {repo.name}
                                </h3>
                                <Badge
                                  variant="outline"
                                  className="text-xs flex-shrink-0"
                                >
                                  {repo.is_private ? (
                                    <>
                                      <Lock className="h-3 w-3 mr-1" /> Private
                                    </>
                                  ) : (
                                    <>
                                      <Globe className="h-3 w-3 mr-1" /> Public
                                    </>
                                  )}
                                </Badge>
                              </div>
                              {repo.description && (
                                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                                  {repo.description}
                                </p>
                              )}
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
                                  {formatTimeAgo(repo.updated_at)}
                                </div>
                              </div>
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-shrink-0"
                              onClick={(e) => e.preventDefault()}
                            >
                              <Star className="h-4 w-4 mr-1" />
                              Star
                            </Button>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Empty State */}
                {!isLoading && sortedRepos.length === 0 && (
                  <div className="text-center py-16 border border-dashed border-border rounded-lg">
                    <Book className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">
                      {searchQuery ? "No repositories found" : "No repositories yet"}
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      {searchQuery
                        ? `No repositories match "${searchQuery}"`
                        : "Create your first repository to get started"}
                    </p>
                    <Link to="/new">
                      <Button variant="hero">
                        <Plus className="h-4 w-4 mr-2" />
                        New repository
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Sidebar - Explore Topics & Activity */}
          <div className="lg:col-span-3 space-y-6">
            {/* Explore Topics */}
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Explore topics</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {topics.map((topic) => (
                  <Link key={topic.name} to={`/topics/${topic.name}`}>
                    <Badge
                      variant="secondary"
                      className="cursor-pointer hover:bg-primary/20 transition-colors"
                    >
                      {topic.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recommended for you */}
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <Users className="h-5 w-5 text-primary" />
                <h3 className="font-semibold">Get started</h3>
              </div>
              <div className="space-y-3">
                <Link
                  to="/new"
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary transition-colors"
                >
                  <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <Plus className="h-4 w-4 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Create a repository</p>
                    <p className="text-xs text-muted-foreground">Start a new project</p>
                  </div>
                </Link>
                <Link
                  to="/explore"
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary transition-colors"
                >
                  <div className="h-8 w-8 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Compass className="h-4 w-4 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Explore Prakalpa</p>
                    <p className="text-xs text-muted-foreground">Discover projects</p>
                  </div>
                </Link>
                <Link
                  to={`/profile/${profile?.username}`}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary transition-colors"
                >
                  <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <Users className="h-4 w-4 text-purple-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">View your profile</p>
                    <p className="text-xs text-muted-foreground">Customize your page</p>
                  </div>
                </Link>
              </div>
            </div>

            {/* Footer Links */}
            <div className="text-xs text-muted-foreground space-y-2">
              <div className="flex flex-wrap gap-2">
                <Link to="/about" className="hover:text-primary">About</Link>
                <span>·</span>
                <Link to="/blog" className="hover:text-primary">Blog</Link>
                <span>·</span>
                <Link to="/terms" className="hover:text-primary">Terms</Link>
                <span>·</span>
                <Link to="/privacy" className="hover:text-primary">Privacy</Link>
              </div>
              <p>© 2024 Prakalpa, Inc.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
