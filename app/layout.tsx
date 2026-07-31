/**
 * layout.tsx — the frame every page is rendered inside
 *
 * Author:  Eric Singer
 * Date:    2026-07-31
 * Course:  CPRG-306 Web Development 2 — Assignment 3
 *
 * Description:
 *   Wraps every page in the shared chrome the assignment asks for: a custom
 *   navbar across the top and a footer carrying the company details at the
 *   bottom. The input is whichever page Next.js is rendering plus the visitor's
 *   session; the processing loads that session once here so the navbar can show
 *   who is signed in without each page having to fetch it again, and lays the
 *   document out as a full-height flex column; the output is the complete HTML
 *   document. Putting the navbar and footer here rather than in the page means
 *   they stay identical everywhere and the footer is pushed to the bottom of
 *   the window even on a short page, because the main content between them is
 *   allowed to grow while they are not.
 */

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getSession } from "@/lib/guards";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IMR Movie Portal",
  description:
    "Internet Movies Rental — browse the film catalogue and, as an administrator, keep it up to date.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Resolved once per request; the navbar needs it and no page should refetch it.
  const session = await getSession();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <Navbar session={session} />
        {children}
        <Footer />
      </body>
    </html>
  );
}
