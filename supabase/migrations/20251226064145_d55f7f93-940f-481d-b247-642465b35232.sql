-- Drop the overly permissive INSERT policy
DROP POLICY IF EXISTS "System can insert login attempts" ON public.login_attempts;

-- Create a restrictive INSERT policy that only allows service role to insert
-- The service role bypasses RLS, so we deny all client-side inserts
-- Login attempts should only be logged by backend/server-side code
CREATE POLICY "Only service role can insert login attempts"
ON public.login_attempts
FOR INSERT
TO authenticated
WITH CHECK (false);

-- Also create a policy for anon to explicitly deny
CREATE POLICY "Deny anonymous insert login attempts"
ON public.login_attempts
FOR INSERT
TO anon
WITH CHECK (false);