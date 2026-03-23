-- Drop the view with security definer and recreate with security invoker
DROP VIEW IF EXISTS public.public_profiles;

-- Create the view with SECURITY INVOKER (default, but explicit)
CREATE VIEW public.public_profiles 
WITH (security_invoker = true)
AS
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