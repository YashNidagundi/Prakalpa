import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/integrations/supabase/client";
import {
  GitBranch,
  Users,
  Shield,
  Zap,
  Code2,
  GitPullRequest,
  Star,
  ArrowRight
} from "lucide-react";

const features = [
  {
    icon: GitBranch,
    title: "Version Control",
    description: "Full Git support with branching, merging, and complete history tracking.",
  },
  {
    icon: Users,
    title: "Collaboration",
    description: "Work together seamlessly with pull requests, code reviews, and team management.",
  },
  {
    icon: Shield,
    title: "Secure",
    description: "Enterprise-grade security with role-based access and encrypted storage.",
  },
  {
    icon: Zap,
    title: "Fast & Reliable",
    description: "Built on modern infrastructure for speed and reliability at any scale.",
  },
];

export default function Index() {
  const [developerCount, setDeveloperCount] = useState<string>("0");
  const [repoCount, setRepoCount] = useState<string>("0");
  const [starCount, setStarCount] = useState<string>("0");

  useEffect(() => {
    const fetchStats = async () => {
      // Fetch Developers count
      const { count: devs } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // Fetch Repositories count
      const { count: repos } = await supabase
        .from('repositories')
        .select('*', { count: 'exact', head: true });

      // Fetch Stars count
      const { count: stars } = await supabase
        .from('stars')
        .select('*', { count: 'exact', head: true });

      if (devs !== null) setDeveloperCount(devs > 1000 ? `${(devs / 1000).toFixed(1)}K+` : devs.toString());
      if (repos !== null) setRepoCount(repos > 1000 ? `${(repos / 1000).toFixed(1)}K+` : repos.toString());
      if (stars !== null) setStarCount(stars > 1000 ? `${(stars / 1000).toFixed(1)}M+` : stars.toString());
    };

    fetchStats();
  }, []);

  const stats = [
    { value: developerCount, label: "Developers" },
    { value: repoCount, label: "Repositories" },
    { value: starCount, label: "Stars" },
    { value: "99.9%", label: "Uptime" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      {/* Hero Section */}
      <main className="flex-1">
        <section className="pt-32 pb-20 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-sm text-muted-foreground mb-8 animate-fade-in">
              <Star className="h-4 w-4 text-primary" />
              <span>The modern way to build software together</span>
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 animate-slide-up">
              <span className="text-primary">{"<>"}</span> Prakalpa
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.1s" }}>
              Collaborate on code snippets, share ideas, and build projects together
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Link to="/register">
                <Button variant="hero" size="xl" className="group">
                  Sign In
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link to="/explore">
                <Button variant="heroOutline" size="xl">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 px-4 border-y border-border bg-secondary/30">
          <div className="container mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className="text-center animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                Everything you need to build
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Prakalpa provides all the tools your team needs to collaborate,
                review code, and ship software faster.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <div
                  key={feature.title}
                  className="group p-6 rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-lg transition-all duration-300 animate-slide-up"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Code Preview Section */}
        <section className="py-20 px-4 bg-secondary/30">
          <div className="container mx-auto max-w-6xl">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-bold mb-6">
                  Review code with context
                </h2>
                <p className="text-lg text-muted-foreground mb-6">
                  Pull requests keep conversations focused and help your team
                  make better decisions together.
                </p>
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-success/20 flex items-center justify-center">
                      <Code2 className="h-4 w-4 text-success" />
                    </div>
                    <span className="text-foreground">Inline code comments</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-info/20 flex items-center justify-center">
                      <GitPullRequest className="h-4 w-4 text-info" />
                    </div>
                    <span className="text-foreground">Pull request reviews</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-warning/20 flex items-center justify-center">
                      <GitBranch className="h-4 w-4 text-warning" />
                    </div>
                    <span className="text-foreground">Branch protection rules</span>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border bg-card p-4 shadow-lg">
                <div className="flex items-center gap-2 mb-4 pb-4 border-b border-border">
                  <div className="h-3 w-3 rounded-full bg-destructive" />
                  <div className="h-3 w-3 rounded-full bg-warning" />
                  <div className="h-3 w-3 rounded-full bg-success" />
                  <span className="ml-4 text-sm text-muted-foreground font-mono">
                    src/app.tsx
                  </span>
                </div>
                <pre className="text-sm font-mono overflow-x-auto">
                  <code className="text-muted-foreground">
                    {`function App() {
  return (
    <div className="app">
      <Header />
      <main>
        <h1>Welcome to Prakalpa</h1>
        <p>Start building amazing things.</p>
      </main>
      <Footer />
    </div>
  );
}`}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto max-w-4xl text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to start building?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join thousands of developers who trust Prakalpa for their code
              collaboration needs.
            </p>
            <Link to="/register">
              <Button variant="hero" size="xl" className="group">
                Create your account
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
