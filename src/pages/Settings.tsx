import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  User,
  Bell,
  Shield,
  Key,
  Palette,
  Upload,
  Trash2,
  Save,
  Loader2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const settingsSections = [
  { id: "profile", label: "Profile", icon: User },
  { id: "account", label: "Account", icon: Key },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "appearance", label: "Appearance", icon: Palette },
];

export default function Settings() {
  const navigate = useNavigate();
  const { user, profile: authProfile, signOut } = useAuth();
  const [activeSection, setActiveSection] = useState("profile");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const { toast } = useToast();

  const [profile, setProfile] = useState({
    full_name: "",
    username: "",
    email: "",
    bio: "",
    location: "",
    website: "",
  });

  const [notifications, setNotifications] = useState({
    emailOnPush: true,
    emailOnPR: true,
    emailOnIssue: true,
    emailWeeklyDigest: false,
    webNotifications: true,
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.uid)
          .single();

        if (error) throw error;

        if (data) {
          setProfile({
            full_name: data.full_name || "",
            username: data.username || "",
            email: data.email || "",
            bio: data.bio || "",
            location: data.location || "",
            website: data.website || "",
          });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
        toast({
          title: "Error",
          description: "Failed to load profile data",
          variant: "destructive",
        });
      } finally {
        setIsFetching(false);
      }
    };

    fetchProfile();
  }, [user, toast]);

  const handleSave = async () => {
    if (!user) return;

    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: profile.full_name || null,
          bio: profile.bio || null,
          location: profile.location || null,
          website: profile.website || null,
        })
        .eq("id", user.uid);

      if (error) throw error;

      toast({
        title: "Settings saved",
        description: "Your profile has been updated successfully.",
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    // This is a placeholder - in production, you'd want a confirmation dialog
    toast({
      title: "Account deletion",
      description: "Please contact support to delete your account.",
    });
  };

  if (isFetching) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          <h1 className="text-2xl font-bold mb-8">Settings</h1>

          <div className="grid md:grid-cols-4 gap-8">
            {/* Sidebar */}
            <nav className="space-y-1">
              {settingsSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${activeSection === section.id
                      ? "bg-secondary text-foreground font-medium"
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                    }`}
                >
                  <section.icon className="h-4 w-4" />
                  {section.label}
                </button>
              ))}
            </nav>

            {/* Content */}
            <div className="md:col-span-3">
              {activeSection === "profile" && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h2 className="text-xl font-semibold mb-1">Profile</h2>
                    <p className="text-sm text-muted-foreground">
                      Manage your public profile information
                    </p>
                  </div>

                  <div className="flex items-start gap-6">
                    <Avatar className="h-24 w-24">
                      <AvatarImage src={authProfile?.avatar_url || undefined} />
                      <AvatarFallback className="text-2xl bg-primary/20">
                        {(profile.full_name || profile.username).charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-2">
                      <Button variant="outline" size="sm" className="gap-2">
                        <Upload className="h-4 w-4" />
                        Upload photo
                      </Button>
                      <p className="text-xs text-muted-foreground">
                        JPG, PNG or GIF. Max 2MB.
                      </p>
                    </div>
                  </div>

                  <Separator />

                  <div className="grid gap-6">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="full_name">Full Name</Label>
                        <Input
                          id="full_name"
                          value={profile.full_name}
                          onChange={(e) =>
                            setProfile({ ...profile, full_name: e.target.value })
                          }
                          placeholder="Your full name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="username">Username</Label>
                        <Input
                          id="username"
                          value={profile.username}
                          disabled
                          className="opacity-60"
                        />
                        <p className="text-xs text-muted-foreground">Username cannot be changed</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={profile.bio}
                        onChange={(e) =>
                          setProfile({ ...profile, bio: e.target.value })
                        }
                        rows={3}
                        placeholder="Tell us about yourself"
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={profile.location}
                          onChange={(e) =>
                            setProfile({ ...profile, location: e.target.value })
                          }
                          placeholder="City, Country"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="website">Website</Label>
                        <Input
                          id="website"
                          type="url"
                          value={profile.website}
                          onChange={(e) =>
                            setProfile({ ...profile, website: e.target.value })
                          }
                          placeholder="https://example.com"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="hero"
                      onClick={handleSave}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          Save changes
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {activeSection === "account" && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h2 className="text-xl font-semibold mb-1">Account</h2>
                    <p className="text-sm text-muted-foreground">
                      Manage your account settings
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="p-4 border border-border rounded-lg">
                      <h3 className="font-medium mb-2">Email address</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Your email address is used for notifications and account
                        recovery.
                      </p>
                      <div className="flex gap-3">
                        <Input value={profile.email} disabled className="max-w-sm opacity-60" />
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">Email cannot be changed</p>
                    </div>

                    <div className="p-4 border border-border rounded-lg">
                      <h3 className="font-medium mb-2">Password</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Change your password to keep your account secure.
                      </p>
                      <Button variant="outline">Change password</Button>
                    </div>

                    <div className="p-4 border border-destructive/50 rounded-lg bg-destructive/5">
                      <h3 className="font-medium text-destructive mb-2">
                        Delete account
                      </h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Permanently delete your account and all of your content.
                        This action cannot be undone.
                      </p>
                      <Button variant="destructive" onClick={handleDeleteAccount}>
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete account
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === "notifications" && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h2 className="text-xl font-semibold mb-1">Notifications</h2>
                    <p className="text-sm text-muted-foreground">
                      Configure how you receive notifications
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="p-4 border border-border rounded-lg space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Push notifications</h4>
                          <p className="text-sm text-muted-foreground">
                            Receive notifications when someone pushes to your
                            repositories
                          </p>
                        </div>
                        <Switch
                          checked={notifications.emailOnPush}
                          onCheckedChange={(checked) =>
                            setNotifications({
                              ...notifications,
                              emailOnPush: checked,
                            })
                          }
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Pull request updates</h4>
                          <p className="text-sm text-muted-foreground">
                            Receive notifications for pull request activity
                          </p>
                        </div>
                        <Switch
                          checked={notifications.emailOnPR}
                          onCheckedChange={(checked) =>
                            setNotifications({
                              ...notifications,
                              emailOnPR: checked,
                            })
                          }
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Issue updates</h4>
                          <p className="text-sm text-muted-foreground">
                            Receive notifications when issues are created or updated
                          </p>
                        </div>
                        <Switch
                          checked={notifications.emailOnIssue}
                          onCheckedChange={(checked) =>
                            setNotifications({
                              ...notifications,
                              emailOnIssue: checked,
                            })
                          }
                        />
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Weekly digest</h4>
                          <p className="text-sm text-muted-foreground">
                            Receive a weekly summary of your activity
                          </p>
                        </div>
                        <Switch
                          checked={notifications.emailWeeklyDigest}
                          onCheckedChange={(checked) =>
                            setNotifications({
                              ...notifications,
                              emailWeeklyDigest: checked,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      variant="hero"
                      onClick={handleSave}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          Save changes
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}

              {activeSection === "security" && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h2 className="text-xl font-semibold mb-1">Security</h2>
                    <p className="text-sm text-muted-foreground">
                      Manage your security preferences
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="p-4 border border-border rounded-lg">
                      <h3 className="font-medium mb-2">Two-factor authentication</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Add an extra layer of security to your account by requiring
                        a verification code.
                      </p>
                      <Button variant="outline">Enable 2FA</Button>
                    </div>

                    <div className="p-4 border border-border rounded-lg">
                      <h3 className="font-medium mb-2">SSH keys</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        SSH keys allow you to connect to Prakalpa without using a
                        password.
                      </p>
                      <Button variant="outline">Add SSH key</Button>
                    </div>

                    <div className="p-4 border border-border rounded-lg">
                      <h3 className="font-medium mb-2">Personal access tokens</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Tokens can be used to access the Prakalpa API.
                      </p>
                      <Button variant="outline">Generate new token</Button>
                    </div>
                  </div>
                </div>
              )}

              {activeSection === "appearance" && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h2 className="text-xl font-semibold mb-1">Appearance</h2>
                    <p className="text-sm text-muted-foreground">
                      Customize how Prakalpa looks for you
                    </p>
                  </div>

                  <div className="space-y-6">
                    <div className="p-4 border border-border rounded-lg">
                      <h3 className="font-medium mb-4">Theme preference</h3>
                      <div className="grid grid-cols-3 gap-4">
                        {["light", "dark", "system"].map((theme) => (
                          <button
                            key={theme}
                            className="p-4 border border-border rounded-lg hover:border-primary transition-colors text-center"
                          >
                            <Palette className="h-6 w-6 mx-auto mb-2" />
                            <span className="text-sm capitalize">{theme}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
