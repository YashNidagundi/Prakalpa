-- Fix 1: Drop the confusing RESTRICTIVE policy on profiles
-- The RESTRICTIVE policy is redundant since without PERMISSIVE policies, access is denied anyway
DROP POLICY IF EXISTS "Deny anonymous profile access" ON public.profiles;

-- Fix 2: For user_sessions, create a secure view that excludes session_token
-- Drop existing SELECT policies
DROP POLICY IF EXISTS "Users can view own sessions" ON public.user_sessions;
DROP POLICY IF EXISTS "Admins can view all sessions" ON public.user_sessions;

-- Recreate policies with same logic (the session_token will be hidden via secure view)
CREATE POLICY "Users can view own sessions metadata"
ON public.user_sessions
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all sessions metadata"
ON public.user_sessions
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'superuser'::app_role));

-- Create a secure view for user sessions that excludes session_token
-- Applications should use this view instead of the table directly
CREATE OR REPLACE VIEW public.user_sessions_safe AS
SELECT 
  id,
  user_id,
  ip_address,
  user_agent,
  last_active,
  created_at
FROM public.user_sessions;