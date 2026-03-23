import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Shield, Lock, Eye, Database, Globe, Mail } from "lucide-react";

export default function Privacy() {
    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="pt-24 pb-12 px-4 bg-gradient-to-b from-primary/5 to-background">
                    <div className="container mx-auto max-w-4xl text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm mb-6">
                            <Shield className="h-4 w-4" />
                            Privacy Policy
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold mb-6">
                            Your Privacy Matters
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            We are committed to protecting your personal information and being transparent
                            about how we collect, use, and share it.
                        </p>
                        <p className="text-sm text-muted-foreground mt-4">
                            Last updated: January 2026
                        </p>
                    </div>
                </section>

                {/* Quick Overview */}
                <section className="py-12 px-4 border-b border-border">
                    <div className="container mx-auto max-w-6xl">
                        <div className="grid md:grid-cols-3 gap-6">
                            {[
                                { icon: Lock, title: "Data Protection", description: "Your data is encrypted and securely stored" },
                                { icon: Eye, title: "Transparency", description: "Clear policies on how we use your information" },
                                { icon: Database, title: "Your Control", description: "You can access, export, or delete your data" },
                            ].map((item) => (
                                <div key={item.title} className="flex items-start gap-4 p-4 rounded-lg bg-secondary/30">
                                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                        <item.icon className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold mb-1">{item.title}</h3>
                                        <p className="text-sm text-muted-foreground">{item.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Privacy Policy Content */}
                <section className="py-12 px-4">
                    <div className="container mx-auto max-w-4xl prose prose-neutral dark:prose-invert">
                        <h2>1. Information We Collect</h2>
                        <p>
                            We collect information you provide directly to us, such as when you create an account,
                            make a repository, or contact us for support.
                        </p>
                        <ul>
                            <li><strong>Account Information:</strong> Email address, username, password, and profile details</li>
                            <li><strong>Content:</strong> Code, files, comments, and other content you upload</li>
                            <li><strong>Usage Data:</strong> Information about how you interact with our services</li>
                            <li><strong>Device Information:</strong> Browser type, IP address, and device identifiers</li>
                        </ul>

                        <h2>2. How We Use Your Information</h2>
                        <p>We use the information we collect to:</p>
                        <ul>
                            <li>Provide, maintain, and improve our services</li>
                            <li>Process transactions and send related information</li>
                            <li>Send you technical notices, updates, and support messages</li>
                            <li>Respond to your comments, questions, and requests</li>
                            <li>Monitor and analyze trends, usage, and activities</li>
                            <li>Detect, investigate, and prevent security incidents</li>
                        </ul>

                        <h2>3. Information Sharing</h2>
                        <p>
                            We do not sell your personal information. We may share your information only in
                            the following circumstances:
                        </p>
                        <ul>
                            <li>With your consent or at your direction</li>
                            <li>With service providers who assist in our operations</li>
                            <li>To comply with legal obligations</li>
                            <li>To protect our rights, privacy, safety, or property</li>
                        </ul>

                        <h2>4. Data Security</h2>
                        <p>
                            We implement appropriate technical and organizational measures to protect your
                            personal information against unauthorized access, alteration, disclosure, or destruction.
                        </p>
                        <ul>
                            <li>All data is encrypted in transit using TLS/SSL</li>
                            <li>Passwords are hashed using industry-standard algorithms</li>
                            <li>Regular security audits and vulnerability assessments</li>
                            <li>Access controls and authentication mechanisms</li>
                        </ul>

                        <h2>5. Your Rights</h2>
                        <p>You have the right to:</p>
                        <ul>
                            <li>Access your personal information</li>
                            <li>Correct inaccurate data</li>
                            <li>Request deletion of your data</li>
                            <li>Export your data in a portable format</li>
                            <li>Opt-out of marketing communications</li>
                        </ul>

                        <h2>6. Cookies and Tracking</h2>
                        <p>
                            We use cookies and similar technologies to provide functionality, analyze usage,
                            and personalize your experience. You can control cookie preferences through your
                            browser settings.
                        </p>

                        <h2>7. Children's Privacy</h2>
                        <p>
                            Our services are not intended for children under 13 years of age. We do not
                            knowingly collect personal information from children under 13.
                        </p>

                        <h2>8. Changes to This Policy</h2>
                        <p>
                            We may update this privacy policy from time to time. We will notify you of any
                            changes by posting the new policy on this page and updating the "Last updated" date.
                        </p>

                        <h2>9. Contact Us</h2>
                        <p>
                            If you have any questions about this privacy policy or our practices, please
                            contact us at:
                        </p>
                        <div className="flex items-center gap-2 p-4 bg-secondary/50 rounded-lg not-prose">
                            <Mail className="h-5 w-5 text-primary" />
                            <span>privacy@prakalpa.dev</span>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
