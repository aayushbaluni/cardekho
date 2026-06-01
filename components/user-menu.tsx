"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/context";
import { User, LogOut } from "lucide-react";
import Link from "next/link";

export function UserMenu() {
  const { user, loading, signOut } = useAuth();

  if (loading) return null;

  if (!user) {
    return (
      <Link href="/auth">
        <Button variant="ghost" size="sm">
          <User className="h-4 w-4 mr-1.5" />
          Sign In
        </Button>
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
        <span className="text-xs font-medium text-primary">
          {user.email?.charAt(0).toUpperCase()}
        </span>
      </div>
      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={signOut}>
        <LogOut className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
