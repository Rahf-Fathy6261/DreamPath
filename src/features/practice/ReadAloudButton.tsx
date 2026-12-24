"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui";
import type { Locale } from "@/content/schemas";
import { useSettingsStore } from "@/features/settings/useSettingsStore";
import { getDictionary } from "@/lib/i18n";
import { useHydrated } from "@/lib/useHydrated";
import { speakText, stopSpeaking } from "@/utils/sound";

interface ReadAloudProps {
  text: string;
  locale: Locale;
}

function ReadAloudControl({ text, locale }: ReadAloudProps) {
  const dict = getDictionary(locale);
  const [isReading, setIsReading] = useState(false);
  const [noVoice, setNoVoice] = useState(false);
  const isSpeaking = useRef(false);
  // Some devices list no voices and then say nothing: if speech never starts, tell the student.
  const heardSpeech = useRef(false);

  // The cleanup runs when the text or language changes, on unmount, and when Next.js hides
  // the screen after navigation, so speech never carries on to somewhere else.
  useLayoutEffect(() => {
    return () => {
      if (!isSpeaking.current) return;
      isSpeaking.current = false;
      stopSpeaking();
      setIsReading(false);
    };
  }, [text, locale]);

  // Returns the button to "Read Aloud" once the browser finishes speaking.
  useLayoutEffect(() => {
    if (!isReading) return;
    const timer = window.setInterval(() => {
      const speech = window.speechSynthesis;
      if (speech?.speaking) heardSpeech.current = true;
      if (speech && (speech.speaking || speech.pending)) return;
      if (!heardSpeech.current) setNoVoice(true);
      isSpeaking.current = false;
      setIsReading(false);
    }, 500);
    return () => window.clearInterval(timer);
  }, [isReading]);

  const handleToggle = () => {
    if (isReading) {
      stopSpeaking();
      isSpeaking.current = false;
      setIsReading(false);
      return;
    }
    heardSpeech.current = false;
    const started = speakText(text, locale);
    setNoVoice(!started);
    isSpeaking.current = started;
    setIsReading(started);
  };

  return (
    <div className="flex flex-col items-start gap-1.5">
      <Button variant="primary" size="lg" onClick={handleToggle} aria-pressed={isReading}>
        {isReading ? (
          <VolumeX className="w-5 h-5" aria-hidden="true" />
        ) : (
          <Volume2 className="w-5 h-5" aria-hidden="true" />
        )}
        <span>{isReading ? dict.practice.stopReading : dict.practice.readAloud}</span>
      </Button>
      {noVoice && (
        <p role="status" className="max-w-xs text-xs font-medium text-on-surface-variant">
          {dict.practice.noVoice}
        </p>
      )}
    </div>
  );
}

/** Reads the given text in the screen's language. Hidden when read-aloud is switched off. */
export function ReadAloudButton(props: ReadAloudProps) {
  const enabled = useSettingsStore((state) => state.readAloudEnabled);
  const hydrated = useHydrated();
  return hydrated && enabled ? <ReadAloudControl {...props} /> : null;
}
