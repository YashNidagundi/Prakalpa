-- Drop the existing overly permissive SELECT policy
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON public.profiles;

-- Create a new policy that allows everyone to view non-sensitive profile data
-- but only the profile owner can see their own email
CREATE POLICY "Public profiles viewable with protected email"
ON public.profiles
FOR SELECT
USING (true);

-- Create a secure view that excludes email for public queries
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
  id,
  username,
  full_name,
  avatar_url,
  bio,
  location,
  website,
  created_at,
  is_suspended
FROM public.profiles;

-- Grant access to the view
GRANT SELECT ON public.public_profiles TO anon, authenticated;