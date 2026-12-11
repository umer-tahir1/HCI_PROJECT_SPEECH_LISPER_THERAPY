import { requireOptionalNativeModule } from 'expo';
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { TurboModuleRegistry } from 'react-native';

// Expo Go has no custom native modules (MMKV, speech recognition). Even trying to load a missing
// one shows a red error screen in development, because Metro reports errors thrown while a module
// loads before any try/catch sees them. So callers ask here first and use a fallback.
// These checks only look the module up; none of them throw when it is missing.

/** True inside the Expo Go app. */
export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

/** MMKV v4 runs on Nitro, whose native part must be built into the app. */
export function hasMmkv(): boolean {
  if (isExpoGo) return false;
  try {
    return TurboModuleRegistry.get('NitroModules') != null;
  } catch {
    return false;
  }
}

/** The on-device speech recognition module (expo-speech-recognition). */
export function hasSpeechRecognition(): boolean {
  if (isExpoGo) return false;
  try {
    return requireOptionalNativeModule('ExpoSpeechRecognition') != null;
  } catch {
    return false;
  }
}
