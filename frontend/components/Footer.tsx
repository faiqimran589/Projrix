import React from "react";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="w-full bg-dark-surface text-pure-white relative overflow-hidden">
      <svg
        viewBox="0 0 1200 320"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="footerWave" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#400014" />
            <stop offset="45%" stopColor="#741F35" />
            <stop offset="100%" stopColor="#171717" />
          </linearGradient>
        </defs>
        <path d="M 0 0 L 860 0 C 780 120 790 220 890 320 L 0 320 Z" fill="url(#footerWave)" />
        <circle cx="960" cy="140" r="145" fill="none" stroke="#741F35" strokeWidth="1" opacity="0.65" />
        <circle cx="1050" cy="190" r="110" fill="none" stroke="#BDB5AA" strokeWidth="0.75" opacity="0.25" />
      </svg>

      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-gutter-lg md:px-page-margin py-8 md:py-12">
        {/* Multi-Column Editorial Footer Links */}
        <div className="grid grid-cols-2 md:grid-cols-12 gap-6 md:gap-8 pb-8 md:pb-10 border-b border-pure-white/20">
          <div className="col-span-2 md:col-span-5 flex flex-col gap-3">
            <span className="font-brand text-brand-wordmark tracking-tight text-pure-white">
              {APP_NAME}
            </span>
            <p className="font-headline text-headline-md text-pure-white">
              Discover. Learn. Build. Inspire.
            </p>
            <p className="font-body text-body-sm text-pure-white/80 max-w-sm">
              A national digital publication celebrating student engineering, research, business, healthcare, and creative projects across Pakistani universities.
            </p>
          </div>
          <div className="md:col-span-3 flex flex-col gap-2">
            <span className="font-label text-label-sm uppercase text-divider-line mb-1">SECTIONS</span>
            <Link href="/" className="font-label text-label-md text-pure-white/85 hover:text-pure-white">Home</Link>
            <Link href="/discover" className="font-label text-label-md text-pure-white/85 hover:text-pure-white">Explore Projects</Link>
            <Link href="/universities" className="font-label text-label-md text-pure-white/85 hover:text-pure-white">Universities</Link>
            <Link href="/students" className="font-label text-label-md text-pure-white/85 hover:text-pure-white">Students</Link>
          </div>
          <div className="md:col-span-2 flex flex-col gap-2">
            <span className="font-label text-label-sm uppercase text-divider-line mb-1">PLATFORM</span>
            <Link href="/about" className="font-label text-label-md text-pure-white/85 hover:text-pure-white">About Us</Link>
            <Link href="/projects/new" className="font-label text-label-md text-pure-white/85 hover:text-pure-white">Submit Project</Link>
            <Link href="/login" className="font-label text-label-md text-pure-white/85 hover:text-pure-white">Sign In</Link>
          </div>
          <div className="md:col-span-2 flex flex-col gap-2">
            <span className="font-label text-label-sm uppercase text-divider-line mb-1">ACCOUNT</span>
            <Link href="/register" className="font-label text-label-md text-pure-white/85 hover:text-pure-white">Create Account</Link>
            <Link href="/my-projects" className="font-label text-label-md text-pure-white/85 hover:text-pure-white">My Projects</Link>
            <Link href="/saved" className="font-label text-label-md text-pure-white/85 hover:text-pure-white">Saved</Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <span className="font-body text-body-sm text-pure-white/75">
            © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
          </span>
          <span className="font-body text-body-sm text-pure-white/75">
            Pakistan National Student Project Archive
          </span>
        </div>
      </div>
    </footer>
  );
}
