import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Logo";
import { Loader2, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const { toast } = useToast();
    const { resetPassword } = useAuth();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!email) {
            toast({
                title: "Email required",
                description: "Please enter your email address.",
                variant: "destructive",
            });
            return;
        }

        setIsLoading(true);

        const { error } = await resetPassword(email);

        setIsLoading(false);

        if (error) {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
            });
            return;
        }

        setIsSubmitted(true);
        toast({
            title: "Email sent",
            description: "Check your inbox for password reset instructions.",
        });
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-4 bg-gradient-subtle">
            <div className="w-full max-w-md">
                <div className="text-center mb-8 animate-fade-in">
                    <Link to="/" className="inline-block mb-6">
                        <Logo size="lg" />
                    </Link>
                    <h1 className="text-2xl font-bold mb-2">Reset Password</h1>
                    <p className="text-muted-foreground">
                        Enter your email to receive reset instructions
                    </p>
                </div>

                <div className="bg-card border border-border rounded-xl p-8 shadow-lg animate-slide-up">
                    {!isSubmitted ? (
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="h-11"
                                    autoFocus
                                />
                            </div>

                            <Button
                                type="submit"
                                variant="hero"
                                className="w-full h-11"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                        Sending link...
                                    </>
                                ) : (
                                    "Send Reset Link"
                                )}
                            </Button>
                        </form>
                    ) : (
                        <div className="text-center space-y-4">
                            <div className="bg-primary/10 text-primary rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className="w-8 h-8"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"
                                    />
                                </svg>
                            </div>
                            <h3 className="text-lg font-semibold">Check your email</h3>
                            <p className="text-muted-foreground text-sm">
                                We've sent a password reset link to <span className="font-medium text-foreground">{email}</span>
                            </p>
                            <Button
                                variant="outline"
                                className="w-full mt-4"
                                onClick={() => setIsSubmitted(false)}
                            >
                                Try another email
                            </Button>
                        </div>
                    )}
                </div>

                <p className="text-center mt-6 text-sm text-muted-foreground animate-fade-in">
                    <Link to="/login" className="inline-flex items-center hover:text-foreground transition-colors">
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Back to sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
