-- Drop the overly permissive "Authenticated users can view profiles" policy
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.profiles;

-- Now the remaining policies are:
-- 1. "Users can view own complete profile" - users can see their own profile (including email)
-- 2. "Admins can view all profiles" - admins/superusers can see all profiles
-- 3. "Deny anonymous profile access" - anonymous users are blocked

-- For viewing other users' profiles, apps should use the public_profiles view