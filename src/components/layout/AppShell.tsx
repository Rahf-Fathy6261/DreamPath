"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { DreamSky } from "@/components/layout/DreamSky";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { AskDreamyOverlay } from "@/components/dreamy/AskDreamyOverlay";
import { useIsFirstVisit } from "@/features/auth/useIsFirstVisit";
import { GuideOverlay } from "@/features/guide/GuideOverlay";
import { useGuideStore } from "@/features/guide/useGuideStore";
import { applyTheme } from "@/features/settings/theme";
import { useSettingsStore } from "@/features/settings/useSettingsStore";
import { useHydrated } from "@/lib/useHydrated";
import { useLocale } from "@/lib/useLocale";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAskDreamy = pathname === "/ask-dreamy";
  const isOnboarding = pathname?.startsWith("/onboarding");
  const locale = useLocale();
  // The landing page has its own top bar, so the home address drops the app frame for it.
  const firstVisit = useIsFirstVisit();
  const isLandingHome = firstVisit !== false && pathname === "/";
  const reduceMotion = useSettingsStore((state) => state.reduceMotion);
  const theme = useSettingsStore((state) => state.theme);
  // Saved in the browser, so only trusted after hydration; Dreamy stays away until then.
  const hideDreamy = useSettingsStore((state) => state.hideDreamy);
  const guiding = useGuideStore((state) => state.status === "running");
  const dreamyAllowed = useHydrated() && !hideDreamy && !guiding;

  // Keeps the page in step with the saved theme, and with the device when "match device" is on.
  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const follow = () => applyTheme("system");
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.reduceMotion = String(reduceMotion);
  }, [locale, reduceMotion]);

  const bare = isOnboarding || isLandingHome || pathname === "/admin";

  // One tree in every case, with <main> in the same place, so moving between the landing page,
  // onboarding and the app never remounts the screens Next.js keeps alive.
  return (
    <div className={`min-h-screen flex bg-surface text-on-surface ${bare ? "flex-col" : ""}`}>
      {/* The landing page and Ask Dreamy paint their own skies. */}
      {!isLandingHome && !isAskDreamy && <DreamSky />}
      {!bare && (
        <div className="hidden md:block w-[240px] shrink-0">
          <Sidebar />
        </div>
      )}

      <div className={`relative z-[1] flex-1 flex flex-col min-w-0 ${bare ? "" : "pb-20 md:pb-8"}`}>
        {!bare && !isAskDreamy && <Header />}
        <main
          className={`flex-1 w-full mx-auto ${
            bare ? "" : isAskDreamy ? "p-2 sm:p-4" : "max-w-7xl p-4 sm:p-6 lg:p-8"
          }`}
        >
          {children}
        </main>
      </div>

      {!bare && !isAskDreamy && dreamyAllowed && <AskDreamyOverlay />}
      {/* Only for students who are in: the landing page and onboarding come first. */}
      {!bare && !isAskDreamy && firstVisit === false && <GuideOverlay />}
      {!bare && <MobileNav />}
    </div>
  );
}
