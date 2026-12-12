import React from "react";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export default function AboutPage() {
  return (
    <main className="flex-1">
      <section className="w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-12 md:py-16">
          <div className="flex items-center gap-4 mb-4">
            <span className="inline-block w-10 h-px bg-primary" aria-hidden="true" />
            <span className="font-label text-label-sm uppercase text-primary">
              ABOUT {APP_NAME}
            </span>
          </div>
          <h1 className="font-title text-display-hero-mobile md:text-display-hero uppercase text-on-surface leading-none tracking-tight">
            ABOUT US<span className="text-primary">.</span>
          </h1>
          <p className="font-headline text-display-serif-md-mobile md:text-display-serif-md italic text-on-surface mt-5 max-w-3xl">
            &ldquo;Preserving and connecting student innovation across every university and academic discipline in Pakistan.&rdquo;
          </p>
        </div>
      </section>

      <section className="w-full border-b border-divider-line">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <span className="font-label text-label-sm uppercase text-primary">OUR MISSION</span>
            <h2 className="font-headline text-headline-lg text-on-surface">
              A permanent national record for student research and applied projects
            </h2>
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              Every semester, university students across Pakistan design engineering prototypes, software systems, business ventures, healthcare studies, and creative works. Too often, these projects remain isolated inside campus folders once the semester ends.
            </p>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {APP_NAME} brings those builds together in one structured, searchable archive—so students from any discipline can showcase their work, discover what peers at other universities are building, and build on real prior work.
            </p>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-divider-line lg:pl-10 flex flex-col gap-6">
            <div className="border-b border-divider-line pb-4">
              <span className="font-label text-label-sm uppercase text-primary">01 / Multi-Discipline</span>
              <p className="font-body text-body-md text-on-surface mt-1">
                Open to Computer Science &amp; IT, Engineering, Business &amp; Management, Medical &amp; Healthcare, Arts &amp; Design, Social Sciences, and Natural Sciences.
              </p>
            </div>
            <div className="border-b border-divider-line pb-4">
              <span className="font-label text-label-sm uppercase text-primary">02 / Open Discovery</span>
              <p className="font-body text-body-md text-on-surface mt-1">
                Anyone can browse projects, universities, and student portfolios without creating an account.
              </p>
            </div>
            <div>
              <span className="font-label text-label-sm uppercase text-primary">03 / Authentic Attribution</span>
              <p className="font-body text-body-md text-on-surface mt-1">
                Students credit teammates, document challenges and learnings, and log development milestones over time.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-12 bg-surface-container/40">
        <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="font-headline text-headline-lg text-on-surface">
              Ready to explore or publish your work?
            </h2>
            <p className="font-body text-body-md text-on-surface-variant mt-1">
              Browse projects nationwide or create an account to publish your own.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/discover"
              className="rounded-full bg-primary px-6 py-3 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors"
            >
              Explore Projects →
            </Link>
            <Link
              href="/register"
              className="rounded-full border border-on-surface px-6 py-3 text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
