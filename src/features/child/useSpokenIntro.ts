import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { services } from '../../services';
import { useSettingsStore } from '../../store/settingsStore';

/**
 * Says `text` once each time the screen comes into view, at the child's speech rate, and
 * stops talking when the child leaves. No-reading mode (HCI rule 5): what is written is
 * also heard. Pass `null` to say nothing.
 */
export function useSpokenIntro(text: string | null) {
  const rate = useSettingsStore((s) => s.settings?.ttsRate ?? 0.85);
  useFocusEffect(
    useCallback(() => {
      if (!text) return;
      // A short pause first, so the screen is visible before the voice starts.
      const t = setTimeout(() => void services.tts.speak(text, { rate }), 400);
      return () => {
        clearTimeout(t);
        services.tts.stop();
      };
    }, [text, rate]),
  );
}
