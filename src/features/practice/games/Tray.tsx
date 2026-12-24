import type { ReactNode } from "react";
import { Button } from "@/components/ui";
import { copy } from "@/content/i18n/sections/games";
import type { Locale } from "@/content/schemas";

/** The strip at the bottom of every board: the latest message, and the tools. */
export function Tray({
  locale,
  message,
  stopped,
  onWait,
  children,
}: {
  locale: Locale;
  message: string;
  stopped: boolean;
  onWait: () => void;
  children?: ReactNode;
}) {
  const text = copy[locale];
  const shown = stopped ? text.stopped : message;
  return (
    <div className="sticky bottom-0 z-10 -mx-3 mt-auto space-y-2 border-t border-hairline bg-surface-container-low px-3 pt-2.5 pb-3 sm:mx-0 sm:rounded-t-3xl sm:border-x sm:px-4">
      <div data-coach="tray" className="flex min-h-10 items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm leading-snug font-semibold sm:text-base">
          <span key={shown} className="animate-rise inline-block">
            {shown}
          </span>
        </p>
        {stopped && (
          <Button size="sm" variant="secondary" onClick={onWait} className="shrink-0">
            {text.wait}
          </Button>
        )}
      </div>
      {children}
    </div>
  );
}
