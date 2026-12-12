import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex-1 flex items-center">
      <div className="max-w-[1440px] mx-auto px-gutter-lg md:px-page-margin py-16 grid grid-cols-1 md:grid-cols-12 gap-10 items-center w-full">
        <div className="md:col-span-7 flex flex-col gap-5">
          <span className="font-label text-label-sm uppercase text-primary">ERROR 404</span>
          <h1 className="font-title text-display-hero-mobile md:text-display-hero uppercase text-on-surface leading-none">
            PAGE NOT FOUND<span className="text-primary">.</span>
          </h1>
          <p className="font-headline text-display-serif-md-mobile md:text-display-serif-md italic text-on-surface">
            &ldquo;The archive entry you are looking for has moved or does not exist.&rdquo;
          </p>
          <div className="pt-2 flex flex-wrap gap-4">
            <Link
              href="/"
              className="rounded-full bg-primary px-7 py-3 text-on-primary font-label text-label-lg hover:bg-primary-hover transition-colors"
            >
              Back to Homepage →
            </Link>
            <Link
              href="/discover"
              className="rounded-full border border-on-surface px-7 py-3 text-on-surface font-label text-label-lg hover:bg-surface-container transition-colors"
            >
              Explore Projects
            </Link>
          </div>
        </div>
        <div className="md:col-span-5 flex justify-center">
          <svg viewBox="0 0 260 260" className="w-60 h-auto" aria-hidden="true">
            <path d="M 30 240 L 30 130 A 100 100 0 0 1 230 130 L 230 240 Z" fill="#741F35" />
            <circle cx="130" cy="130" r="64" fill="#F5F1E9" />
            <circle cx="130" cy="130" r="90" fill="none" stroke="#171717" strokeWidth="1.25" />
          </svg>
        </div>
      </div>
    </main>
  );
}
