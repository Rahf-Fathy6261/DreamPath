import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/layout/AppShell";
import { THEME_BOOT_SCRIPT } from "@/features/settings/themeBoot";

// Served from this site, so a slow connection to Google cannot hold up the page.
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });

export const metadata: Metadata = {
  title: "DreamPath — Student Career Exploration Dashboard",
  description:
    "Explore real-world careers, interactive simulations, and skill journeys for Malaysian secondary students (Nebula tier, ages 13–17, Form 1–5).",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jakarta.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
      </head>
      <body className="bg-surface text-on-surface min-h-screen antialiased selection:bg-primary-fixed selection:text-on-primary-fixed">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
