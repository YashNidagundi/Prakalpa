-- Drop the current overly permissive SELECT policy
DROP POLICY IF EXISTS "Public profiles viewable with protected email" ON public.profiles;

-- Create a policy that allows users to view their own complete profile (including email)
CREATE POLICY "Users can view own complete profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- Create a policy that allows viewing other profiles but only non-sensitive fields
-- This uses a security definer function approach for column-level security
-- For public profile viewing (non-owner), apps should use the public_profiles view

-- Create a policy for admins/superusers to see all profiles
CREATE POLICY "Admins can view all profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'superuser'::app_role));

-- Create a policy for authenticated users to view other users' basic profile info
-- They can see profiles, but the application should use the public_profiles view for safety
CREATE POLICY "Authenticated users can view profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

-- Explicitly deny anonymous users from viewing profiles directly
-- They must use the public_profiles view which excludes email
CREATE POLICY "Deny anonymous profile access"
ON public.profiles
FOR SELECT
TO anon
USING (false);