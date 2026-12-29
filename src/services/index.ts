import { env } from '../config/env';
import type { Services } from '../types';
import { createMmkvKV } from './local/kv';
import { createMockServices } from './mocks';
import { stt } from './speech/stt';
import { tts } from './speech/tts';
import { onBackOnline, isOnline } from './sync/netinfo';
import { createSyncEngine } from './sync/queue';
import { createAuthService } from './supabase/auth';
import { getSupabase } from './supabase/client';
import { createChildRepo } from './supabase/childRepo';
import { createProgressRepo } from './supabase/progressRepo';
import { createSettingsRepo } from './supabase/settingsRepo';
import { createSupabaseExecutor, createSupabasePuller } from './supabase/remote';

function createRealServices(): Services {
  const kv = createMmkvKV();
  const client = getSupabase();
  const auth = createAuthService();
  const sync = createSyncEngine({ kv, execute: createSupabaseExecutor(client), isOnline });
  // Upload whatever is waiting now, and again whenever the internet comes back.
  void sync.flush();
  onBackOnline(() => void sync.flush());

  const deps = {
    kv,
    getUserId: auth.getUserId,
    sink: sync,
    puller: createSupabasePuller(client, { pending: sync.pending, isOnline }),
    now: () => new Date().toISOString(),
  };
  return {
    auth,
    children: createChildRepo(deps),
    settings: createSettingsRepo(deps),
    progress: createProgressRepo(deps),
    tts,
    stt,
  };
}

/** Real Supabase when EXPO_PUBLIC_USE_MOCKS is not "true"; sample data kept on this phone otherwise. */
export const services: Services = env.useMocks
  ? createMockServices(
      env.useRealSpeech ? { tts, stt } : undefined,
      createMmkvKV('soundsprout-demo'),
    )
  : createRealServices();
