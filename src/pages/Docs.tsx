import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
    Book,
    Rocket,
    GitBranch,
    Users,
    Code2,
    Terminal,
    FileCode,
    GitPullRequest,
    Settings,
    ExternalLink
} from "lucide-react";

const sections = [
    {
        icon: Rocket,
        title: "Getting Started",
        description: "Learn the basics of Prakalpa and get your first project up and running.",
        articles: [
            "Creating your first repository",
            "Cloning and pushing code",
            "Setting up your profile",
            "Inviting collaborators"
        ]
    },
    {
        icon: GitBranch,
        title: "Version Control",
        description: "Master Git workflows and branching strategies with Prakalpa.",
        articles: [
            "Understanding branches",
            "Merging and rebasing",
            "Resolving conflicts",
            "Branch protection rules"
        ]
    },
    {
        icon: GitPullRequest,
        title: "Pull Requests",
        description: "Collaborate effectively with code reviews and pull requests.",
        articles: [
            "Creating a pull request",
            "Reviewing code changes",
            "Managing feedback",
            "Merging pull requests"
        ]
    },
    {
        icon: Users,
        title: "Collaboration",
        description: "Work together with your team on shared projects.",
        articles: [
            "Team management",
            "Access permissions",
            "Organization settings",
            "Project boards"
        ]
    },
    {
        icon: Settings,
        title: "Account & Settings",
        description: "Configure your account and personalize your experience.",
        articles: [
            "Profile customization",
            "Security settings",
            "Notification preferences",
            "Theme options"
        ]
    },
    {
        icon: Terminal,
        title: "API & Integrations",
        description: "Connect Prakalpa with your favorite tools and workflows.",
        articles: [
            "REST API overview",
            "Authentication tokens",
            "Webhooks setup",
            "CI/CD integration"
        ]
    }
];

const quickLinks = [
    { icon: FileCode, label: "Quick Start Guide", href: "#quickstart" },
    { icon: Book, label: "API Reference", href: "#api" },
    { icon: Code2, label: "Code Examples", href: "#examples" },
];

export default function Docs() {
    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="pt-24 pb-16 px-4 bg-gradient-to-b from-info/5 to-background">
                    <div className="container mx-auto max-w-4xl text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-info/10 text-info text-sm mb-6">
                            <Book className="h-4 w-4" />
                            Documentation
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold mb-6 animate-fade-in">
                            Prakalpa <span className="text-primary">Documentation</span>
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8 animate-slide-up">
                            Everything you need to know to get started and make the most of Prakalpa.
                        </p>

                        {/* Quick Links */}
                        <div className="flex justify-center gap-4 flex-wrap">
                            {quickLinks.map((link) => (
                                <Button key={link.label} variant="outline" className="gap-2">
                                    <link.icon className="h-4 w-4" />
                                    {link.label}
                                </Button>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Search Section */}
                <section className="py-8 px-4 border-b border-border">
                    <div className="container mx-auto max-w-2xl">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search documentation..."
                                className="w-full h-12 px-4 rounded-lg border border-border bg-background focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
                            />
                            <kbd className="absolute right-4 top-1/2 -translate-y-1/2 px-2 py-1 text-xs bg-secondary rounded border border-border">
                                ⌘K
                            </kbd>
                        </div>
                    </div>
                </section>

                {/* Documentation Sections */}
                <section className="py-16 px-4">
                    <div className="container mx-auto max-w-6xl">
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {sections.map((section) => (
                                <div
                                    key={section.title}
                                    className="p-6 rounded-xl border border-border bg-card hover:border-primary/50 hover:shadow-lg transition-all duration-300"
                                >
                                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                                        <section.icon className="h-6 w-6 text-primary" />
                                    </div>
                                    <h3 className="text-lg font-semibold mb-2">{section.title}</h3>
                                    <p className="text-sm text-muted-foreground mb-4">{section.description}</p>
                                    <ul className="space-y-2">
                                        {section.articles.map((article) => (
                                            <li key={article}>
                                                <a
                                                    href="#"
                                                    className="text-sm text-primary hover:underline flex items-center gap-1"
                                                >
                                                    {article}
                                                    <ExternalLink className="h-3 w-3" />
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Help Section */}
                <section className="py-16 px-4 bg-secondary/30">
                    <div className="container mx-auto max-w-4xl text-center">
                        <h2 className="text-2xl font-bold mb-4">Need more help?</h2>
                        <p className="text-muted-foreground mb-8">
                            Can't find what you're looking for? Our community is here to help.
                        </p>
                        <div className="flex justify-center gap-4 flex-wrap">
                            <Button variant="outline" className="gap-2">
                                <Users className="h-4 w-4" />
                                Community Forum
                            </Button>
                            <Link to="/explore">
                                <Button variant="hero" className="gap-2">
                                    Explore Projects
                                    <ExternalLink className="h-4 w-4" />
                                </Button>
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
