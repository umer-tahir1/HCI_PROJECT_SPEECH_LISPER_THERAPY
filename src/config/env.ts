export const env = {
  useMocks: process.env.EXPO_PUBLIC_USE_MOCKS === 'true',
  // In mock mode, use the phone's real voice and microphone instead of the scripted ones.
  useRealSpeech: process.env.EXPO_PUBLIC_REAL_SPEECH === 'true',
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
} as const;
