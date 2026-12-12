import type { Metadata } from "next";
import { DM_Serif_Display, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "@/app/providers";
import { Navbar } from "@/components/Navbar";
import { ConditionalFooter } from "@/components/ConditionalFooter";
import { APP_NAME } from "@/lib/constants";

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-dm-serif",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: `${APP_NAME} — National Student Project Discovery Platform`,
  description:
    "Discover academic projects, final-year capstones, and student innovations across universities in Pakistan.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${dmSerif.variable} ${manrope.variable}`}>
      <body className="bg-surface text-on-surface font-body antialiased min-h-screen flex flex-col overflow-x-hidden">
        <Providers>
          <Navbar />
          <div className="flex-1 flex flex-col min-w-0 relative">{children}</div>
          <ConditionalFooter />
        </Providers>
      </body>
    </html>
  );
}
