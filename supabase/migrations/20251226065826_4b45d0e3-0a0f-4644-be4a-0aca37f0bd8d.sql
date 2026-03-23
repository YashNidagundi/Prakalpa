-- Fix the SECURITY DEFINER view issue by recreating it with SECURITY INVOKER
DROP VIEW IF EXISTS public.user_sessions_safe;

CREATE VIEW public.user_sessions_safe 
WITH (security_invoker = true) AS
SELECT 
  id,
  user_id,
  ip_address,
  user_agent,
  last_active,
  created_at
FROM public.user_sessions;