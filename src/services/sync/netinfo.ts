import NetInfo from '@react-native-community/netinfo';

export async function isOnline(): Promise<boolean> {
  const s = await NetInfo.fetch();
  return s.isConnected !== false && s.isInternetReachable !== false;
}

/** Calls `onOnline` every time the phone gets internet back. Returns an unsubscribe function. */
export function onBackOnline(onOnline: () => void): () => void {
  return NetInfo.addEventListener((s) => {
    if (s.isConnected && s.isInternetReachable !== false) onOnline();
  });
}
