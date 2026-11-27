"use client";

import { useCallback, useEffect, useState } from "react";

export type SpeechLang = "en" | "uz";

const LANG_TAGS: Record<SpeechLang, string> = { en: "en-US", uz: "uz-UZ" };

/**
 * Browsers almost always ship English voices; other languages (Uzbek in particular) are spoken
 * only when the device really has a voice for them, never by a wrong-language fallback voice.
 */
const ALWAYS_AVAILABLE: readonly SpeechLang[] = ["en"];

function findVoice(voices: SpeechSynthesisVoice[], lang: SpeechLang) {
  return voices.find((v) => v.lang.toLowerCase().startsWith(lang));
}

/** Text-to-speech via the browser's free Web Speech API. */
export function useSpeech() {
  const [supported, setSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    setSupported(true);
    // Voices load asynchronously in most browsers.
    const update = () => setVoices(synth.getVoices());
    update();
    synth.addEventListener("voiceschanged", update);
    return () => synth.removeEventListener("voiceschanged", update);
  }, []);

  /** Whether a speak button for this language should be shown. */
  const canSpeak = useCallback(
    (lang: SpeechLang) =>
      supported && (ALWAYS_AVAILABLE.includes(lang) || !!findVoice(voices, lang)),
    [supported, voices],
  );

  const speak = useCallback((text: string, lang: SpeechLang) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return;
    const synth = window.speechSynthesis;
    const voice = findVoice(synth.getVoices(), lang);
    if (!voice && !ALWAYS_AVAILABLE.includes(lang)) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = LANG_TAGS[lang];
    }
    utterance.rate = 0.95;
    synth.speak(utterance);
  }, []);

  return { supported, canSpeak, speak };
}
