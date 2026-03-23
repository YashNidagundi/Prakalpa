import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Book,
  Star,
  GitFork,
  Eye,
  Code,
  GitBranch,
  History,
  Tag,
  Users,
  Settings,
  Copy,
  Check,
  File,
  Folder,
  ChevronDown,
  GitPullRequest,
  CircleDot,
  Lock,
  Globe,
  Clock,
  Download,
  ExternalLink,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { FileUpload } from "@/components/repository/FileUpload";

interface RepositoryData {
  id: string;
  name: string;
  description: string | null;
  is_private: boolean;
  default_branch: string;
  stars_count: number;
  forks_count: number;
  watchers_count: number;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

interface RepositoryFile {
  id: string;
  file_path: string;
  file_name: string;
  file_type: string;
  file_size: number;
  storage_path: string;
  created_at: string;
  updated_at: string;
}

export default function Repository() {
  const { owner, repo } = useParams();
  const { user, profile } = useAuth();
  const [copied, setCopied] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState("main");
  const [activeTab, setActiveTab] = useState("code");
  const [repository, setRepository] = useState<RepositoryData | null>(null);
  const [files, setFiles] = useState<RepositoryFile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isOwner = user && profile?.username === owner;
  const cloneUrl = `https://prakalpa.dev/${owner}/${repo}.git`;

  const fetchRepositoryData = async () => {
    if (!owner || !repo) return;

    setIsLoading(true);
    setError(null);

    try {
      // First get the owner's profile to get their ID
      const { data: ownerProfile, error: ownerError } = await supabase
        .from("public_profiles")
        .select("id")
        .eq("username", owner)
        .maybeSingle();

      if (ownerError) throw ownerError;
      if (!ownerProfile) {
        setError("Repository owner not found");
        setIsLoading(false);
        return;
      }

      // Then get the repository
      const { data: repoData, error: repoError } = await supabase
        .from("repositories")
        .select("*")
        .eq("owner_id", ownerProfile.id)
        .eq("name", repo)
        .maybeSingle();

      if (repoError) throw repoError;
      if (!repoData) {
        setError("Repository not found");
        setIsLoading(false);
        return;
      }

      setRepository(repoData);

      // Fetch files for this repository
      const { data: filesData, error: filesError } = await supabase
        .from("repository_files")
        .select("*")
        .eq("repository_id", repoData.id)
        .order("file_type", { ascending: true }) // Folders first
        .order("file_name", { ascending: true });

      if (filesError) throw filesError;
      setFiles(filesData || []);
    } catch (err: any) {
      console.error("Error fetching repository:", err);
      setError(err.message || "Failed to load repository");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRepositoryData();
  }, [owner, repo]);

  const handleCopy = () => {
    navigator.clipboard.writeText(cloneUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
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

  if (error || !repository) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex flex-col items-center justify-center h-[60vh] text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-2xl font-bold mb-2">Repository not found</h2>
          <p className="text-muted-foreground mb-4">
            {error || `The repository "${owner}/${repo}" doesn't exist.`}
          </p>
          <Link to="/dashboard">
            <Button>Go to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const branches = [repository.default_branch || "main"];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-6">
        {/* Repository Header */}
        <div className="mb-6 animate-fade-in">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
            <Book className="h-4 w-4" />
            <Link to={`/profile/${owner}`} className="hover:text-primary hover:underline">
              {owner}
            </Link>
            <span>/</span>
            <Link to={`/repo/${owner}/${repo}`} className="font-semibold text-foreground hover:underline">
              {repository.name}
            </Link>
            <Badge variant="outline" className="ml-2">
              {repository.is_private ? (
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
          {repository.description && (
            <p className="text-muted-foreground mb-4">{repository.description}</p>
          )}

          <div className="flex flex-wrap items-center gap-4">
            <Button variant="outline" size="sm" className="gap-2">
              <Eye className="h-4 w-4" />
              Watch
              <Badge variant="secondary" className="ml-1">{repository.watchers_count}</Badge>
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <GitFork className="h-4 w-4" />
              Fork
              <Badge variant="secondary" className="ml-1">{repository.forks_count}</Badge>
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
              <Star className="h-4 w-4" />
              Star
              <Badge variant="secondary" className="ml-1">{repository.stars_count}</Badge>
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-border mb-6">
          <nav className="flex gap-6 -mb-px overflow-x-auto">
            {[
              { id: "code", label: "Code", icon: Code },
              { id: "issues", label: "Issues", icon: CircleDot, count: 0 },
              { id: "pulls", label: "Pull requests", icon: GitPullRequest, count: 0 },
              { id: "settings", label: "Settings", icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-1 py-3 border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    {tab.count}
                  </Badge>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Code Tab Content */}
        {activeTab === "code" && (
          <div className="grid lg:grid-cols-4 gap-6 animate-slide-up">
            <div className="lg:col-span-3 space-y-4">
              {/* Branch/Clone Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="gap-2">
                      <GitBranch className="h-4 w-4" />
                      {selectedBranch}
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                    {branches.map((branch) => (
                      <DropdownMenuItem
                        key={branch}
                        onClick={() => setSelectedBranch(branch)}
                      >
                        {branch}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <GitBranch className="h-4 w-4" />
                  <span>1 branch</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Tag className="h-4 w-4" />
                  <span>0 tags</span>
                </div>

                <div className="flex-1" />

                {/* Add File Button - Only for owner */}
                {isOwner && repository && (
                  <FileUpload
                    repositoryId={repository.id}
                    repositoryName={repository.name}
                    ownerUsername={owner || ""}
                    onUploadComplete={fetchRepositoryData}
                  />
                )}

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="hero" className="gap-2">
                      <Code className="h-4 w-4" />
                      Code
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-80">
                    <div className="p-3">
                      <p className="font-medium mb-2">Clone</p>
                      <div className="flex items-center gap-2 bg-secondary rounded-lg p-2">
                        <code className="text-sm flex-1 truncate">{cloneUrl}</code>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 flex-shrink-0"
                          onClick={handleCopy}
                        >
                          {copied ? (
                            <Check className="h-4 w-4 text-success" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    <DropdownMenuItem className="gap-2">
                      <Download className="h-4 w-4" />
                      Download ZIP
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <ExternalLink className="h-4 w-4" />
                      Open with Desktop
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {/* File Browser */}
              <div className="border border-border rounded-lg overflow-hidden">
                {files.length === 0 ? (
                  /* Empty State */
                  <div className="p-12 text-center">
                    <Folder className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
                    <h3 className="text-lg font-medium mb-2">This repository is empty</h3>
                    <p className="text-muted-foreground mb-4">
                      Get started by uploading some files
                    </p>
                    {isOwner && repository && (
                      <FileUpload
                        repositoryId={repository.id}
                        repositoryName={repository.name}
                        ownerUsername={owner || ""}
                        onUploadComplete={fetchRepositoryData}
                      />
                    )}
                  </div>
                ) : (
                  <table className="w-full">
                    <tbody>
                      {files.map((file) => (
                        <tr
                          key={file.id}
                          className="border-b border-border last:border-0 hover:bg-secondary/50 transition-colors"
                        >
                          <td className="py-2 px-4">
                            <div className="flex items-center gap-2">
                              {file.file_type === "folder" ? (
                                <Folder className="h-4 w-4 text-info" />
                              ) : (
                                <File className="h-4 w-4 text-muted-foreground" />
                              )}
                              <span className="font-medium">{file.file_name}</span>
                            </div>
                          </td>
                          <td className="py-2 px-4 text-sm text-muted-foreground hidden md:table-cell">
                            {formatFileSize(file.file_size)}
                          </td>
                          <td className="py-2 px-4 text-sm text-muted-foreground text-right whitespace-nowrap">
                            {formatTimeAgo(file.updated_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* README placeholder if files exist */}
              {files.length > 0 && (
                <div className="border border-border rounded-lg overflow-hidden">
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-secondary/30">
                    <Book className="h-4 w-4" />
                    <span className="font-medium">README.md</span>
                  </div>
                  <div className="p-6 text-center text-muted-foreground">
                    <p>Upload a README.md file to display repository documentation here.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-3">About</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {repository.description || "No description provided."}
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Star className="h-4 w-4" />
                    {repository.stars_count} stars
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Eye className="h-4 w-4" />
                    {repository.watchers_count} watching
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <GitFork className="h-4 w-4" />
                    {repository.forks_count} forks
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    Updated {formatTimeAgo(repository.updated_at)}
                  </div>
                </div>
              </div>

              <div className="border-t border-border pt-6">
                <h3 className="font-semibold mb-3">Files</h3>
                <p className="text-sm text-muted-foreground">
                  {files.length} {files.length === 1 ? "file" : "files"} in this repository
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Issues Tab */}
        {activeTab === "issues" && (
          <div className="animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Button variant="secondary" size="sm">
                  <CircleDot className="h-4 w-4 mr-2 text-success" />
                  Open (0)
                </Button>
                <Button variant="ghost" size="sm">
                  <Check className="h-4 w-4 mr-2" />
                  Closed (0)
                </Button>
              </div>
              <Button variant="hero" size="sm">
                New issue
              </Button>
            </div>

            <div className="text-center py-12 text-muted-foreground">
              <CircleDot className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No issues yet</p>
              <p className="text-sm">Create an issue to start a discussion</p>
            </div>
          </div>
        )}

        {/* Pull Requests Tab */}
        {activeTab === "pulls" && (
          <div className="animate-slide-up">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <Button variant="secondary" size="sm">
                  <GitPullRequest className="h-4 w-4 mr-2 text-success" />
                  Open (0)
                </Button>
                <Button variant="ghost" size="sm">
                  <Check className="h-4 w-4 mr-2" />
                  Merged (0)
                </Button>
              </div>
              <Button variant="hero" size="sm">
                New pull request
              </Button>
            </div>

            <div className="text-center py-12 text-muted-foreground">
              <GitPullRequest className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No pull requests yet</p>
              <p className="text-sm">Create a pull request to propose changes</p>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === "settings" && (
          <div className="max-w-2xl animate-slide-up">
            <h2 className="text-xl font-bold mb-6">Repository Settings</h2>
            <div className="space-y-6">
              <div className="p-4 border border-border rounded-lg">
                <h3 className="font-medium mb-2">Repository name</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Changing the name will update all references to this repository.
                </p>
                <div className="flex gap-3">
                  <input
                    defaultValue={repository.name}
                    className="flex h-10 w-full max-w-sm rounded-md border border-input bg-background px-3 py-2 text-sm"
                  />
                  <Button variant="outline">Rename</Button>
                </div>
              </div>

              <div className="p-4 border border-destructive/50 rounded-lg bg-destructive/5">
                <h3 className="font-medium text-destructive mb-2">Danger Zone</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Once you delete a repository, there is no going back.
                </p>
                <Button variant="destructive">Delete this repository</Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
