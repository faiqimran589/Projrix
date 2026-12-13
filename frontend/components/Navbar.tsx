"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Menu, X, ChevronDown, Bookmark, FolderKanban, Settings, Shield, LogOut } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useAuth } from "@/lib/auth-context";
import { getInitials } from "@/lib/utils";

export function Navbar() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const isAdmin = user?.role === "admin";
  const navItems = isAdmin
    ? [{ href: "/portal-9x4k", label: "Admin Control Center", match: (p: string) => p.startsWith("/portal-9x4k") }]
    : [
        { href: "/discover", label: "Explore", match: (p: string) => p.startsWith("/discover") || p.startsWith("/explore") || p.startsWith("/projects") },
        { href: "/universities", label: "Universities", match: (p: string) => p.startsWith("/universities") },
        { href: "/students", label: "Students", match: (p: string) => p.startsWith("/students") },
        { href: "/about", label: "About Us", match: (p: string) => p.startsWith("/about") },
        ...(user && user.role !== "admin"
          ? [{ href: "/my-projects", label: "My Projects", match: (p: string) => p.startsWith("/my-projects") }]
          : []),
      ];

  return (
    <header className="w-full bg-surface border-b border-on-surface sticky top-0 z-40">
      <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin h-20 flex items-center justify-between gap-gutter-md">
        <Link href="/" className="shrink-0">
          <BrandLogo />
        </Link>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-gutter-xl h-full">
          {navItems.map((item) => {
            const isActive = item.match(pathname || "");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative h-full inline-flex items-center font-label text-label-lg transition-colors duration-state-change ${
                  isActive ? "text-primary" : "text-on-surface hover:text-primary"
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#E8839B]"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <Link
                href={user.role === "admin" ? "/portal-9x4k" : "/projects/new"}
                className="inline-flex items-center justify-center rounded-full bg-primary px-4 md:px-5 py-2.5 text-on-primary font-label text-label-md md:text-label-lg hover:bg-primary-hover transition-colors duration-state-change whitespace-nowrap"
              >
                {user.role === "admin" ? "Admin Portal →" : "Submit Project →"}
              </Link>

              <DropdownMenu.Root>
                <DropdownMenu.Trigger asChild>
                  <button
                    type="button"
                    aria-label="Account menu"
                    className="inline-flex items-center gap-2 rounded-full border border-divider-line bg-surface pl-1.5 pr-3 py-1 hover:border-on-surface transition-colors"
                  >
                    {user.avatar_url ? (
                      <img
                        src={user.avatar_url}
                        alt={user.full_name}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                    ) : (
                      <span className="h-8 w-8 rounded-full bg-dark-surface text-pure-white flex items-center justify-center font-label text-label-sm">
                        {getInitials(user.full_name)}
                      </span>
                    )}
                    <ChevronDown className="w-4 h-4 text-on-surface-variant" />
                  </button>
                </DropdownMenu.Trigger>

                <DropdownMenu.Portal>
                  <DropdownMenu.Content
                    align="end"
                    sideOffset={8}
                    className="z-50 min-w-[220px] bg-pure-white border border-on-surface p-1.5 rounded-md shadow-lg"
                  >
                    <div className="px-3 py-2 border-b border-divider-line mb-1">
                      <p className="font-title text-label-lg text-on-surface truncate">
                        {user.full_name}
                      </p>
                      <p className="font-body text-body-sm text-on-surface-variant truncate">
                        {user.email}
                      </p>
                    </div>
                    {user.role !== "admin" && (
                      <>
                        <DropdownMenu.Item asChild>
                          <Link
                            href="/my-projects"
                            className="flex items-center gap-2.5 px-3 py-2 font-label text-label-md text-on-surface hover:bg-surface-container cursor-pointer outline-none"
                          >
                            <FolderKanban className="w-4 h-4 text-primary" />
                            My Projects
                          </Link>
                        </DropdownMenu.Item>
                        <DropdownMenu.Item asChild>
                          <Link
                            href="/saved"
                            className="flex items-center gap-2.5 px-3 py-2 font-label text-label-md text-on-surface hover:bg-surface-container cursor-pointer outline-none"
                          >
                            <Bookmark className="w-4 h-4 text-primary" />
                            Saved Projects
                          </Link>
                        </DropdownMenu.Item>
                        <DropdownMenu.Item asChild>
                          <Link
                            href="/settings/profile"
                            className="flex items-center gap-2.5 px-3 py-2 font-label text-label-md text-on-surface hover:bg-surface-container cursor-pointer outline-none"
                          >
                            <Settings className="w-4 h-4 text-primary" />
                            Profile Settings
                          </Link>
                        </DropdownMenu.Item>
                      </>
                    )}
                    {user.role === "admin" && (
                      <DropdownMenu.Item asChild>
                        <Link
                          href="/portal-9x4k"
                          className="flex items-center gap-2.5 px-3 py-2 font-label text-label-md text-primary hover:bg-primary-tint cursor-pointer outline-none"
                        >
                          <Shield className="w-4 h-4" />
                          Admin Portal
                        </Link>
                      </DropdownMenu.Item>
                    )}
                    <DropdownMenu.Separator className="my-1 h-px bg-divider-line" />
                    <DropdownMenu.Item
                      onSelect={handleLogout}
                      className="flex items-center gap-2.5 px-3 py-2 font-label text-label-md text-error hover:bg-primary-tint cursor-pointer outline-none"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </DropdownMenu.Item>
                  </DropdownMenu.Content>
                </DropdownMenu.Portal>
              </DropdownMenu.Root>
            </>
          ) : (
            <div className="hidden sm:inline-flex items-center rounded-full border border-divider-line bg-pure-white p-1 gap-1">
              <Link
                href="/login"
                className="rounded-full px-4 py-1.5 font-label text-label-md text-on-surface hover:bg-surface-container transition-colors whitespace-nowrap"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-primary px-4 py-1.5 text-on-primary font-label text-label-md hover:bg-primary-hover transition-colors whitespace-nowrap"
              >
                Get Started →
              </Link>
            </div>
          )}

          <button
            type="button"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center border border-divider-line bg-surface text-on-surface shrink-0"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-divider-line bg-surface px-gutter-lg py-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-md">
            {navItems.map((item) => {
              const isActive = item.match(pathname || "");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`font-label text-label-lg py-1.5 border-b ${
                    isActive ? "text-primary border-primary" : "text-on-surface border-divider-line"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            {user ? (
              <>
                {user.role !== "admin" && (
                  <>
                    <Link href="/saved" onClick={() => setMobileOpen(false)} className="font-label text-label-lg text-on-surface py-1 border-b border-divider-line">
                      Saved Projects
                    </Link>
                    <Link href="/settings/profile" onClick={() => setMobileOpen(false)} className="font-label text-label-lg text-on-surface py-1 border-b border-divider-line">
                      Profile Settings
                    </Link>
                  </>
                )}
                {user.role === "admin" && (
                  <Link href="/portal-9x4k" onClick={() => setMobileOpen(false)} className="font-label text-label-lg text-primary py-1 border-b border-divider-line">
                    Admin Portal
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                  className="text-left font-label text-label-lg text-error py-1"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center justify-between pt-2">
                <Link href="/login" onClick={() => setMobileOpen(false)} className="font-label text-label-lg text-on-surface underline underline-offset-4">
                  Sign In
                </Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="rounded-full bg-primary px-4 py-1.5 text-on-primary font-label text-label-md">
                  Get Started →
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
