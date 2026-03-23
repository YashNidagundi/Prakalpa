import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
    GitBranch,
    Users,
    Globe,
    Rocket,
    Heart,
    Code2,
    Zap,
    Shield,
    ArrowRight
} from "lucide-react";

const team = [
    { name: "Yash Nidagundi", role: "Founder & CEO", avatar: "Y" },
    { name: "Prakalpa Team", role: "Core Developers", avatar: "P" },
];

const milestones = [
    { year: "2026", event: "Prakalpa was founded with a vision to democratize code collaboration" },
    { year: "2026", event: "Launched public beta with repository hosting and team features" },
    { year: "2026", event: "Growing developer community building amazing projects" },
];

export default function About() {
    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="pt-24 pb-16 px-4 bg-gradient-to-b from-primary/5 to-background">
                    <div className="container mx-auto max-w-4xl text-center">
                        <h1 className="text-4xl md:text-5xl font-bold mb-6 animate-fade-in">
                            About <span className="text-primary">Prakalpa</span>
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto animate-slide-up">
                            We're building the future of code collaboration. A platform where developers
                            come together to create, share, and build amazing software.
                        </p>
                    </div>
                </section>

                {/* Mission Section */}
                <section className="py-16 px-4">
                    <div className="container mx-auto max-w-6xl">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div>
                                <h2 className="text-3xl font-bold mb-6">Our Mission</h2>
                                <p className="text-muted-foreground mb-4">
                                    Prakalpa was born from a simple idea: coding should be collaborative,
                                    accessible, and enjoyable. We believe that the best software is built
                                    when developers can easily share ideas and work together.
                                </p>
                                <p className="text-muted-foreground mb-6">
                                    Our platform provides all the tools you need to host your code,
                                    review changes, track issues, and collaborate with developers worldwide.
                                </p>
                                <div className="flex gap-4">
                                    <Link to="/register">
                                        <Button variant="hero" className="gap-2">
                                            Join Us <ArrowRight className="h-4 w-4" />
                                        </Button>
                                    </Link>
                                    <Link to="/explore">
                                        <Button variant="outline">Explore Projects</Button>
                                    </Link>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                {[
                                    { icon: GitBranch, label: "Version Control", color: "text-primary" },
                                    { icon: Users, label: "Collaboration", color: "text-success" },
                                    { icon: Globe, label: "Open Source", color: "text-info" },
                                    { icon: Rocket, label: "Innovation", color: "text-warning" },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="p-6 rounded-xl border border-border bg-card hover:border-primary/50 transition-all"
                                    >
                                        <item.icon className={`h-8 w-8 ${item.color} mb-3`} />
                                        <p className="font-medium">{item.label}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Values Section */}
                <section className="py-16 px-4 bg-secondary/30">
                    <div className="container mx-auto max-w-6xl">
                        <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
                        <div className="grid md:grid-cols-3 gap-8">
                            {[
                                {
                                    icon: Heart,
                                    title: "Developer First",
                                    description: "Every feature we build starts with developers in mind. Your experience matters most."
                                },
                                {
                                    icon: Shield,
                                    title: "Trust & Security",
                                    description: "Your code is your life's work. We protect it with enterprise-grade security."
                                },
                                {
                                    icon: Zap,
                                    title: "Speed & Reliability",
                                    description: "Fast, reliable infrastructure that scales with your projects and teams."
                                },
                            ].map((value) => (
                                <div key={value.title} className="text-center p-6">
                                    <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                                        <value.icon className="h-7 w-7 text-primary" />
                                    </div>
                                    <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                                    <p className="text-muted-foreground">{value.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Timeline Section */}
                <section className="py-16 px-4">
                    <div className="container mx-auto max-w-4xl">
                        <h2 className="text-3xl font-bold text-center mb-12">Our Journey</h2>
                        <div className="space-y-8">
                            {milestones.map((milestone, index) => (
                                <div key={index} className="flex gap-4">
                                    <div className="flex flex-col items-center">
                                        <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                                            {milestone.year.slice(2)}
                                        </div>
                                        {index < milestones.length - 1 && (
                                            <div className="flex-1 w-0.5 bg-border mt-2" />
                                        )}
                                    </div>
                                    <div className="pb-8">
                                        <p className="font-semibold text-primary">{milestone.year}</p>
                                        <p className="text-muted-foreground">{milestone.event}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Team Section */}
                <section className="py-16 px-4 bg-secondary/30">
                    <div className="container mx-auto max-w-4xl text-center">
                        <h2 className="text-3xl font-bold mb-12">Meet the Team</h2>
                        <div className="flex justify-center gap-8 flex-wrap">
                            {team.map((member) => (
                                <div key={member.name} className="text-center">
                                    <div className="h-24 w-24 rounded-full bg-primary/20 flex items-center justify-center text-3xl font-bold text-primary mx-auto mb-4">
                                        {member.avatar}
                                    </div>
                                    <p className="font-semibold">{member.name}</p>
                                    <p className="text-sm text-muted-foreground">{member.role}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="py-20 px-4">
                    <div className="container mx-auto max-w-4xl text-center">
                        <Code2 className="h-12 w-12 text-primary mx-auto mb-6" />
                        <h2 className="text-3xl font-bold mb-4">Ready to start building?</h2>
                        <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                            Join Prakalpa today and be part of a growing community of developers.
                        </p>
                        <Link to="/register">
                            <Button variant="hero" size="xl" className="gap-2">
                                Create Free Account <ArrowRight className="h-4 w-4" />
                            </Button>
                        </Link>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
