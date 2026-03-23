import { auth } from "@/integrations/firebase/client";
import { supabase } from "@/integrations/supabase/client";
import {
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut as firebaseSignOut,
    signInWithPopup,
    GoogleAuthProvider,
    User as FirebaseUser,
    updateProfile
} from "firebase/auth";

// Initialize Google Auth Provider
const googleProvider = new GoogleAuthProvider();

export const authService = {
    // Sign Up with Email/Password
    signUp: async (email: string, pass: string, username: string) => {
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
            const user = userCredential.user;

            // Update display name with username
            await updateProfile(user, {
                displayName: username
            });

            // Create profile in Supabase for data storage
            const { error: profileError } = await supabase
                .from("profiles")
                .insert({
                    id: user.uid,
                    username: username,
                    email: email,
                    full_name: username
                });

            if (profileError) {
                console.error("Error creating Supabase profile:", profileError);
            }

            // Create default user role in Supabase
            const { error: roleError } = await supabase
                .from("user_roles")
                .insert({
                    user_id: user.uid,
                    role: "user"
                });

            if (roleError) {
                console.error("Error creating user role:", roleError);
            }

            return { user, error: null };
        } catch (error: any) {
            return { user: null, error };
        }
    },

    // Sign In with Email/Password
    signIn: async (email: string, pass: string) => {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, pass);
            return { user: userCredential.user, error: null };
        } catch (error: any) {
            return { user: null, error };
        }
    },

    // Sign In with Google
    signInWithGoogle: async () => {
        try {
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;

            // Check if user profile already exists in Supabase
            const { data: existingProfile } = await supabase
                .from("profiles")
                .select("id")
                .eq("id", user.uid)
                .maybeSingle();

            // If no profile exists, create one
            if (!existingProfile) {
                // Generate username from email or display name
                const emailPrefix = user.email?.split("@")[0] || "";
                const username = user.displayName?.replace(/\s+/g, "").toLowerCase() || emailPrefix;

                // Create profile in Supabase
                const { error: profileError } = await supabase
                    .from("profiles")
                    .insert({
                        id: user.uid,
                        username: username,
                        email: user.email,
                        full_name: user.displayName || username,
                        avatar_url: user.photoURL
                    });

                if (profileError) {
                    console.error("Error creating Supabase profile:", profileError);
                }

                // Create default user role
                const { error: roleError } = await supabase
                    .from("user_roles")
                    .insert({
                        user_id: user.uid,
                        role: "user"
                    });

                if (roleError) {
                    console.error("Error creating user role:", roleError);
                }
            }

            return { user, error: null };
        } catch (error: any) {
            return { user: null, error };
        }
    },

    // Sign Out
    signOut: async () => {
        try {
            await firebaseSignOut(auth);
            return { error: null };
        } catch (error: any) {
            return { error };
        }
    },

    // Password Reset
    resetPassword: async (email: string) => {
        try {
            const actionCodeSettings = {
                url: window.location.origin + '/login',
                handleCodeInApp: false,
            };

            await sendPasswordResetEmail(auth, email, actionCodeSettings);
            return { error: null };
        } catch (error: any) {
            return { error };
        }
    },

    // Get Current User
    getCurrentUser: () => {
        return auth.currentUser;
    }
};
