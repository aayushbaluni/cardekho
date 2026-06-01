"use client";

import { useEffect } from "react";
import { useAuth } from "@/lib/auth/context";
import { useShortlistStore } from "@/lib/store";

export function AuthSync() {
  const { user } = useAuth();
  const { isAuthenticated, setAuthenticated, logout, mergeAndSyncToServer } = useShortlistStore();

  useEffect(() => {
    if (user && !isAuthenticated) {
      setAuthenticated(user.id);
      mergeAndSyncToServer();
    } else if (!user && isAuthenticated) {
      logout();
    }
  }, [user, isAuthenticated, setAuthenticated, logout, mergeAndSyncToServer]);

  return null;
}
