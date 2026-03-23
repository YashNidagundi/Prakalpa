import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Book,
  Star,
  GitFork,
  MapPin,
  Link as LinkIcon,
  Calendar,
  Users,
  Building,
  Mail,
  Clock,
  Lock,
  Globe,
  Loader2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";

interface ProfileData {
  id: string;
  username: string;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  location: string | null;
  website: string | null;
  email?: string; // Only available for own profile
  created_at: string | null;
}

interface Repository {
  id: string;
  name: string;
  description: string | null;
  is_private: boolean;
  stars_count: number;
  forks_count: number;
  updated_at: string | null;
}

export default function Profile() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("repositories");
  const [searchQuery, setSearchQuery] = useState("");
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const isOwnProfile = user && profileData?.id === user.uid;

  useEffect(() => {
    const fetchProfileData = async () => {
      if (!username) return;

      setIsLoading(true);
      try {
        // Check if viewing own profile
        const isViewingOwnProfile = user && username === user.displayName;

        let profile;

        if (isViewingOwnProfile) {
          // Fetch from profiles table for own profile (includes email)
          const { data, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("username", username)
            .maybeSingle();

          if (error) throw error;
          profile = data;
        } else {
          // Fetch from public_profiles view for other users (excludes email)
          const { data, error } = await supabase
            .from("public_profiles")
            .select("*")
            .eq("username", username)
            .maybeSingle();

          if (error) throw error;
          profile = data;
        }

        if (!profile) {
          setProfileData(null);
          setIsLoading(false);
          return;
        }

        setProfileData(profile as ProfileData);

        // Fetch user's repositories (only public ones for other users)
        let reposQuery = supabase
          .from("repositories")
          .select("*")
          .eq("owner_id", profile.id)
          .order("updated_at", { ascending: false });

        // If not viewing own profile, only show public repos
        if (!isViewingOwnProfile) {
          reposQuery = reposQuery.eq("is_private", false);
        }

        const { data: repos, error: reposError } = await reposQuery;

        if (reposError) throw reposError;
        setRepositories(repos || []);
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, [username, user]);

  const getContributionColor = (count: number) => {
    if (count === 0) return "bg-secondary";
    if (count < 3) return "bg-success/30";
    if (count < 6) return "bg-success/50";
    if (count < 9) return "bg-success/70";
    return "bg-success";
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Unknown";
    return format(new Date(dateString), "MMMM yyyy");
  };

  const formatUpdatedAt = (dateString: string | null) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return "1 day ago";
    return `${Math.floor(diffInHours / 24)} days ago`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <h2 className="text-2xl font-bold mb-2">User not found</h2>
          <p className="text-muted-foreground mb-4">
            The user "{username}" doesn't exist.
          </p>
          <Button onClick={() => navigate("/")}>Go Home</Button>
        </div>
      </div>
    );
  }

  // Mock contributions for now (could be a future feature)
  const mockContributions = Array.from({ length: 52 * 7 }, (_, i) => ({
    date: new Date(Date.now() - (52 * 7 - i) * 24 * 60 * 60 * 1000),
    count: Math.floor(Math.random() * 10),
  }));

  const filteredRepos = repositories.filter((repo) =>
    repo.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar - Profile Info */}
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col items-center lg:items-start">
              <Avatar className="h-64 w-64 border-4 border-border mb-4">
                <AvatarImage src={profileData.avatar_url || undefined} />
                <AvatarFallback className="text-6xl bg-primary/20">
                  {(profileData.full_name || profileData.username).charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <h1 className="text-2xl font-bold">{profileData.full_name || profileData.username}</h1>
              <p className="text-xl text-muted-foreground">{profileData.username}</p>
            </div>

            {profileData.bio && (
              <p className="text-muted-foreground">{profileData.bio}</p>
            )}

            {isOwnProfile ? (
              <Button variant="outline" className="w-full" onClick={() => navigate("/settings")}>
                Edit profile
              </Button>
            ) : (
              <Button variant="hero" className="w-full">
                Follow
              </Button>
            )}

            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">0</span>
                <span className="text-muted-foreground">followers</span>
              </div>
              <span className="text-muted-foreground">·</span>
              <div className="flex items-center gap-1">
                <span className="font-medium">0</span>
                <span className="text-muted-foreground">following</span>
              </div>
            </div>

            <div className="space-y-2">
              {profileData.location && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span>{profileData.location}</span>
                </div>
              )}
              {profileData.email && (
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <a href={`mailto:${profileData.email}`} className="text-primary hover:underline">
                    {profileData.email}
                  </a>
                </div>
              )}
              {profileData.website && (
                <div className="flex items-center gap-2 text-sm">
                  <LinkIcon className="h-4 w-4 text-muted-foreground" />
                  <a
                    href={profileData.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {profileData.website.replace("https://", "").replace("http://", "")}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">
                  Joined {formatDate(profileData.created_at)}
                </span>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6 animate-slide-up">
            {/* Contribution Graph */}
            <div className="border border-border rounded-lg p-4">
              <h3 className="font-medium mb-4">
                {repositories.length * 12} contributions in the last year
              </h3>
              <div className="overflow-x-auto">
                <div className="flex gap-1 min-w-max">
                  {Array.from({ length: 52 }).map((_, weekIndex) => (
                    <div key={weekIndex} className="flex flex-col gap-1">
                      {Array.from({ length: 7 }).map((_, dayIndex) => {
                        const contribution =
                          mockContributions[weekIndex * 7 + dayIndex];
                        return (
                          <div
                            key={dayIndex}
                            className={`h-3 w-3 rounded-sm ${getContributionColor(
                              contribution?.count || 0
                            )}`}
                            title={`${contribution?.count || 0} contributions`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-end gap-2 mt-3 text-xs text-muted-foreground">
                <span>Less</span>
                <div className="flex gap-1">
                  {[0, 2, 5, 8, 10].map((level) => (
                    <div
                      key={level}
                      className={`h-3 w-3 rounded-sm ${getContributionColor(level)}`}
                    />
                  ))}
                </div>
                <span>More</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-border">
              <nav className="flex gap-6 -mb-px">
                {[
                  { id: "repositories", label: "Repositories", count: repositories.length },
                  { id: "stars", label: "Stars", count: 0 },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-1 py-3 border-b-2 transition-colors ${activeTab === tab.id
                      ? "border-primary text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {tab.label}
                    <Badge variant="secondary" className="text-xs">
                      {tab.count}
                    </Badge>
                  </button>
                ))}
              </nav>
            </div>

            {/* Search */}
            <div className="relative">
              <Input
                placeholder="Find a repository..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Repository List */}
            {activeTab === "repositories" && (
              <div className="space-y-4">
                {filteredRepos.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <Book className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>{searchQuery ? "No repositories found" : "No repositories yet"}</p>
                    {isOwnProfile && !searchQuery && (
                      <Button className="mt-4" onClick={() => navigate("/new")}>
                        Create your first repository
                      </Button>
                    )}
                  </div>
                ) : (
                  filteredRepos.map((repo) => (
                    <div
                      key={repo.id}
                      className="p-4 border border-border rounded-lg hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-2">
                            <Link
                              to={`/repo/${username}/${repo.name}`}
                              className="font-semibold text-primary hover:underline"
                            >
                              {repo.name}
                            </Link>
                            <Badge variant="outline" className="text-xs">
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
                            <p className="text-sm text-muted-foreground mb-3">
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
                              {formatUpdatedAt(repo.updated_at)}
                            </div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          <Star className="h-4 w-4 mr-1" />
                          Star
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === "stars" && (
              <div className="text-center py-12 text-muted-foreground">
                <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Starred repositories will appear here</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
