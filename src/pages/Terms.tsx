import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FileText, CheckCircle, AlertTriangle, Mail } from "lucide-react";

export default function Terms() {
    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />

            <main className="flex-1">
                {/* Hero Section */}
                <section className="pt-24 pb-12 px-4 bg-gradient-to-b from-warning/5 to-background">
                    <div className="container mx-auto max-w-4xl text-center">
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-warning/10 text-warning text-sm mb-6">
                            <FileText className="h-4 w-4" />
                            Terms of Service
                        </div>
                        <h1 className="text-4xl md:text-5xl font-bold mb-6">
                            Terms of Service
                        </h1>
                        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                            Please read these terms carefully before using Prakalpa.
                            By using our services, you agree to be bound by these terms.
                        </p>
                        <p className="text-sm text-muted-foreground mt-4">
                            Effective Date: January 2026
                        </p>
                    </div>
                </section>

                {/* Quick Summary */}
                <section className="py-12 px-4 border-b border-border">
                    <div className="container mx-auto max-w-4xl">
                        <div className="bg-info/5 border border-info/20 rounded-lg p-6">
                            <h3 className="font-semibold flex items-center gap-2 mb-4">
                                <CheckCircle className="h-5 w-5 text-info" />
                                Quick Summary
                            </h3>
                            <ul className="space-y-2 text-sm text-muted-foreground">
                                <li>• You own your code and content</li>
                                <li>• We provide the platform to host and collaborate on your projects</li>
                                <li>• You're responsible for keeping your account secure</li>
                                <li>• Don't use our platform for illegal or harmful activities</li>
                                <li>• We may update these terms with notice</li>
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Terms Content */}
                <section className="py-12 px-4">
                    <div className="container mx-auto max-w-4xl prose prose-neutral dark:prose-invert">
                        <h2>1. Acceptance of Terms</h2>
                        <p>
                            By accessing or using Prakalpa ("Service"), you agree to be bound by these Terms of Service
                            ("Terms"). If you disagree with any part of the terms, you may not access the Service.
                        </p>

                        <h2>2. Description of Service</h2>
                        <p>
                            Prakalpa is a code hosting and collaboration platform that allows users to:
                        </p>
                        <ul>
                            <li>Create and manage code repositories</li>
                            <li>Collaborate with other developers</li>
                            <li>Track issues and pull requests</li>
                            <li>Share and discover open source projects</li>
                        </ul>

                        <h2>3. User Accounts</h2>
                        <h3>3.1 Account Creation</h3>
                        <p>
                            To use certain features of the Service, you must create an account. You agree to provide
                            accurate, current, and complete information during registration.
                        </p>
                        <h3>3.2 Account Security</h3>
                        <p>
                            You are responsible for safeguarding your password and for all activities that occur
                            under your account. You must notify us immediately of any unauthorized use.
                        </p>
                        <h3>3.3 Account Requirements</h3>
                        <p>
                            You must be at least 13 years old to create an account. By creating an account, you
                            represent that you meet this requirement.
                        </p>

                        <h2>4. User Content</h2>
                        <h3>4.1 Ownership</h3>
                        <p>
                            You retain ownership of all content you submit, post, or display on or through the Service.
                            By submitting content, you grant us a license to host and display that content.
                        </p>
                        <h3>4.2 Responsibility</h3>
                        <p>
                            You are solely responsible for the content you post and any consequences thereof. You
                            represent that you have all necessary rights to the content you submit.
                        </p>

                        <h2>5. Acceptable Use</h2>
                        <p>You agree not to:</p>
                        <ul>
                            <li>Use the Service for any illegal purpose</li>
                            <li>Upload malicious code, viruses, or harmful content</li>
                            <li>Harass, abuse, or harm other users</li>
                            <li>Attempt to gain unauthorized access to any part of the Service</li>
                            <li>Violate any applicable laws or regulations</li>
                            <li>Infringe on the intellectual property rights of others</li>
                            <li>Use the Service to distribute spam or unwanted communications</li>
                        </ul>

                        <div className="bg-warning/5 border border-warning/20 rounded-lg p-6 not-prose my-6">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="font-semibold mb-2">Violation Consequences</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Violations of these terms may result in account suspension, termination,
                                        or legal action depending on the severity of the violation.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <h2>6. Intellectual Property</h2>
                        <p>
                            The Service and its original content, features, and functionality are owned by Prakalpa
                            and are protected by international copyright, trademark, and other intellectual property laws.
                        </p>

                        <h2>7. Third-Party Links</h2>
                        <p>
                            Our Service may contain links to third-party websites or services that are not owned or
                            controlled by Prakalpa. We have no control over the content, privacy policies, or practices
                            of any third-party websites.
                        </p>

                        <h2>8. Termination</h2>
                        <p>
                            We may terminate or suspend your account immediately, without prior notice or liability,
                            for any reason, including breach of these Terms. Upon termination, your right to use the
                            Service will cease immediately.
                        </p>

                        <h2>9. Limitation of Liability</h2>
                        <p>
                            In no event shall Prakalpa, its directors, employees, or agents be liable for any indirect,
                            incidental, special, consequential, or punitive damages arising out of your use of the Service.
                        </p>

                        <h2>10. Disclaimer</h2>
                        <p>
                            The Service is provided on an "AS IS" and "AS AVAILABLE" basis. Prakalpa makes no warranties,
                            expressed or implied, regarding the operation or availability of the Service.
                        </p>

                        <h2>11. Changes to Terms</h2>
                        <p>
                            We reserve the right to modify or replace these Terms at any time. We will provide notice
                            of any material changes by posting the new Terms on this page and updating the effective date.
                        </p>

                        <h2>12. Governing Law</h2>
                        <p>
                            These Terms shall be governed by and construed in accordance with applicable laws, without
                            regard to conflict of law provisions.
                        </p>

                        <h2>13. Contact Information</h2>
                        <p>If you have any questions about these Terms, please contact us at:</p>
                        <div className="flex items-center gap-2 p-4 bg-secondary/50 rounded-lg not-prose">
                            <Mail className="h-5 w-5 text-primary" />
                            <span>legal@prakalpa.dev</span>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
