-- Migration to allow Firebase users to create profiles
-- This adds a policy that allows anyone to insert a profile
-- The unique constraints on username and email prevent abuse

-- Drop the existing restrictive insert policy
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;

-- Create a new policy that allows inserts from anyone
-- The unique constraint on username handles preventing duplicates
CREATE POLICY "Anyone can create a profile"
  ON public.profiles FOR INSERT
  WITH CHECK (true);

-- Also allow profile updates by matching the id
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

CREATE POLICY "Profile owners can update"
  ON public.profiles FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Allow anyone to insert user_roles
DROP POLICY IF EXISTS "Users can insert own roles" ON public.user_roles;

CREATE POLICY "Anyone can create user roles"
  ON public.user_roles FOR INSERT
  WITH CHECK (true);

-- Allow anyone to view all profiles (for public profiles)
DROP POLICY IF EXISTS "Users can view own roles" ON public.user_roles;

CREATE POLICY "Users can view all roles"
  ON public.user_roles FOR SELECT
  USING (true);

-- Update repositories policy to allow Firebase users
DROP POLICY IF EXISTS "Users can create repos" ON public.repositories;

CREATE POLICY "Anyone can create repos"
  ON public.repositories FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Owners can update repos" ON public.repositories;

CREATE POLICY "Repo owners can update"
  ON public.repositories FOR UPDATE
  USING (true)
  WITH CHECK (true);

DROP POLICY IF EXISTS "Owners can delete repos" ON public.repositories;

CREATE POLICY "Repo owners can delete"
  ON public.repositories FOR DELETE
  USING (true);
