import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

type AppRole = "admin" | "moderator" | "user" | "superuser";

interface UseRolesReturn {
  roles: AppRole[];
  isAdmin: boolean;
  isSuperUser: boolean;
  isModerator: boolean;
  isLoading: boolean;
  hasRole: (role: AppRole) => boolean;
}

export function useRoles(): UseRolesReturn {
  const { user } = useAuth();
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setRoles([]);
      setIsLoading(false);
      return;
    }

    const fetchRoles = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.uid);

      if (!error && data) {
        setRoles(data.map((r) => r.role as AppRole));
      }
      setIsLoading(false);
    };

    fetchRoles();
  }, [user]);

  const hasRole = (role: AppRole) => roles.includes(role);
  const isAdmin = hasRole("admin") || hasRole("superuser");
  const isSuperUser = hasRole("superuser");
  const isModerator = hasRole("moderator") || isAdmin;

  return {
    roles,
    isAdmin,
    isSuperUser,
    isModerator,
    isLoading,
    hasRole,
  };
}
