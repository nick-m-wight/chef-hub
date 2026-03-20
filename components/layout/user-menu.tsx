"use client";

import { useState, useRef, useEffect } from "react";
import { Avatar, Badge, Button } from "@/components/ui";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

interface UserMenuProps {
  profile: Profile;
  chefSlug?: string | null;
}

export function UserMenu({ profile, chefSlug }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
      >
        <Avatar
          src={profile.avatar_url}
          alt={profile.display_name || profile.username}
          size="sm"
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 bg-panel border border-raised rounded-lg shadow-lg py-2 z-50">
          <div className="px-4 py-3 border-b border-raised">
            <p className="font-medium">{profile.display_name || profile.username}</p>
            <Badge variant="cuisine" className="mt-1 capitalize">
              {profile.role}
            </Badge>
          </div>

          <div className="py-2">
            {profile.role === "admin" && (
              <Link
                href="/admin/dashboard"
                className="block px-4 py-2 hover:bg-slate transition-colors text-signal"
                onClick={() => setIsOpen(false)}
              >
                Admin CRM
              </Link>
            )}
            {profile.role === "chef" && (
              <>
                <Link
                  href="/studio"
                  className="block px-4 py-2 hover:bg-slate transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Chef Studio
                </Link>
                <Link
                  href={chefSlug ? `/chef/${chefSlug}` : "/"}
                  className="block px-4 py-2 hover:bg-slate transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  My Profile
                </Link>
              </>
            )}
            {profile.role === "viewer" && (
              <>
                <Link
                  href="/dashboard"
                  className="block px-4 py-2 hover:bg-slate transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Dashboard
                </Link>
                <Link
                  href="/library"
                  className="block px-4 py-2 hover:bg-slate transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  My Library
                </Link>
                <Link
                  href="/bookings"
                  className="block px-4 py-2 hover:bg-slate transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  My Bookings
                </Link>
                <Link
                  href="/subscribe"
                  className="block px-4 py-2 hover:bg-slate transition-colors text-signal"
                  onClick={() => setIsOpen(false)}
                >
                  Subscribe to Premium
                </Link>
                <Link
                  href="/watch"
                  className="block px-4 py-2 hover:bg-slate transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  Browse Chefs
                </Link>
              </>
            )}
          </div>

          <div className="border-t border-raised pt-2">
            <button
              onClick={handleSignOut}
              className="w-full text-left px-4 py-2 hover:bg-slate transition-colors text-mid"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
