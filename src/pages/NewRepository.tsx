import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Book, Lock, Globe, Loader2, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

const gitignoreTemplates = [
  "None",
  "Node",
  "Python",
  "Java",
  "Go",
  "Rust",
  "Ruby",
  "C++",
];

const licenses = [
  "None",
  "MIT License",
  "Apache License 2.0",
  "GNU GPLv3",
  "BSD 3-Clause",
  "ISC License",
];

export default function NewRepository() {
  const { user, profile } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    visibility: "public",
    initReadme: true,
    gitignore: "None",
    license: "None",
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const username = profile?.username || "user";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create a repository.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // Insert the repository into Supabase
      const { data, error } = await supabase
        .from("repositories")
        .insert({
          owner_id: user.uid,
          name: formData.name,
          description: formData.description || null,
          is_private: formData.visibility === "private",
          default_branch: "main",
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      toast({
        title: "Repository created!",
        description: `${formData.name} has been created successfully.`,
      });

      navigate(`/repo/${username}/${formData.name}`);
    } catch (error: any) {
      console.error("Error creating repository:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to create repository. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8 animate-fade-in">
            <h1 className="text-2xl font-bold mb-2">Create a new repository</h1>
            <p className="text-muted-foreground">
              A repository contains all project files, including the revision
              history.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8 animate-slide-up">
            {/* Repository Name */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="owner">Owner</Label>
                  <Select value={username} disabled>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={username}>
                        <div className="flex items-center gap-2">
                          <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium">
                            {username.charAt(0).toUpperCase()}
                          </div>
                          {username}
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <span className="text-2xl text-muted-foreground mt-6">/</span>
                <div className="flex-1 space-y-2">
                  <Label htmlFor="name">Repository name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name: slugify(e.target.value),
                      })
                    }
                    placeholder="my-awesome-project"
                    required
                  />
                </div>
              </div>
              {formData.name && (
                <p className="text-sm text-muted-foreground">
                  Your repository will be created at{" "}
                  <span className="font-mono text-foreground">
                    prakalpa.dev/{username}/{formData.name}
                  </span>
                </p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="A short description of your repository"
                className="resize-none"
                rows={3}
              />
            </div>

            <div className="border-t border-border pt-6" />

            {/* Visibility */}
            <div className="space-y-4">
              <Label>Visibility</Label>
              <RadioGroup
                value={formData.visibility}
                onValueChange={(value) =>
                  setFormData({ ...formData, visibility: value })
                }
                className="space-y-3"
              >
                <div className="flex items-start gap-3 p-4 border border-border rounded-lg hover:border-primary/50 transition-colors cursor-pointer">
                  <RadioGroupItem value="public" id="public" className="mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-muted-foreground" />
                      <Label htmlFor="public" className="font-medium cursor-pointer">
                        Public
                      </Label>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Anyone on the internet can see this repository. You choose
                      who can commit.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-4 border border-border rounded-lg hover:border-primary/50 transition-colors cursor-pointer">
                  <RadioGroupItem value="private" id="private" className="mt-1" />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-muted-foreground" />
                      <Label htmlFor="private" className="font-medium cursor-pointer">
                        Private
                      </Label>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      You choose who can see and commit to this repository.
                    </p>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <div className="border-t border-border pt-6" />

            {/* Initialize repository */}
            <div className="space-y-4">
              <Label>Initialize this repository with:</Label>

              <div className="flex items-start gap-3 p-4 border border-border rounded-lg">
                <Checkbox
                  id="readme"
                  checked={formData.initReadme}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, initReadme: checked as boolean })
                  }
                />
                <div className="flex-1">
                  <Label htmlFor="readme" className="font-medium cursor-pointer">
                    Add a README file
                  </Label>
                  <p className="text-sm text-muted-foreground mt-1">
                    This is where you can write a long description for your
                    project.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Add .gitignore</Label>
                  <Select
                    value={formData.gitignore}
                    onValueChange={(value) =>
                      setFormData({ ...formData, gitignore: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {gitignoreTemplates.map((template) => (
                        <SelectItem key={template} value={template}>
                          {template}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Choose a license</Label>
                  <Select
                    value={formData.license}
                    onValueChange={(value) =>
                      setFormData({ ...formData, license: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {licenses.map((license) => (
                        <SelectItem key={license} value={license}>
                          {license}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-start gap-2 p-3 bg-secondary/50 rounded-lg text-sm">
                <Info className="h-4 w-4 text-info flex-shrink-0 mt-0.5" />
                <p className="text-muted-foreground">
                  A license tells others what they can and can't do with your
                  code.{" "}
                  <a href="#" className="text-primary hover:underline">
                    Learn more about licenses.
                  </a>
                </p>
              </div>
            </div>

            <div className="border-t border-border pt-6" />

            {/* Submit */}
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="hero"
                size="lg"
                disabled={!formData.name || isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating repository...
                  </>
                ) : (
                  <>
                    <Book className="h-4 w-4" />
                    Create repository
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
