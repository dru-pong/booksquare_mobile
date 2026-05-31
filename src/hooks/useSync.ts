/**
 * useSync — auto-syncs when connectivity changes.
 *
 * Runs a sync:
 *   1. On app launch (after auth)
 *   2. When device comes back online
 *   3. On manual trigger (pull-to-refresh, sync button)
 *
 * Provides: syncing state, last sync time, manual sync trigger, online status.
 */

import { useState, useEffect, useCallback, useRef } from "react";
import NetInfo from "@react-native-community/netinfo";
import { runSync, getLastSyncTimestamp } from "../database/sync";

interface SyncState {
  isSyncing: boolean;
  isOnline: boolean;
  lastSyncAt: number | null;
  lastSyncResult: string | null;
}

export default function useSync(isLoggedIn: boolean) {
  const [state, setState] = useState<SyncState>({
    isSyncing: false,
    isOnline: true,
    lastSyncAt: null,
    lastSyncResult: null,
  });
  const wasOffline = useRef(false);

  // Load last sync timestamp on mount
  useEffect(() => {
    if (isLoggedIn) {
      getLastSyncTimestamp().then((ts) => {
        setState((s) => ({ ...s, lastSyncAt: ts }));
      });
    }
  }, [isLoggedIn]);

  const doSync = useCallback(async () => {
    if (state.isSyncing || !isLoggedIn) return;

    setState((s) => ({ ...s, isSyncing: true, lastSyncResult: null }));

    const result = await runSync();

    setState((s) => ({
      ...s,
      isSyncing: false,
      lastSyncAt: result.timestamp || s.lastSyncAt,
      lastSyncResult: result.success
        ? `Synced: ${result.pulled} pulled, ${result.pushed} pushed`
        : `Sync failed: ${result.error}`,
    }));

    return result;
  }, [isLoggedIn, state.isSyncing]);

  // Watch connectivity
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((netState) => {
      const online = !!netState.isConnected && !!netState.isInternetReachable;
      setState((s) => ({ ...s, isOnline: online }));

      // Auto-sync when coming back online
      if (online && wasOffline.current && isLoggedIn) {
        doSync();
      }
      wasOffline.current = !online;
    });

    return () => unsubscribe();
  }, [isLoggedIn, doSync]);

  // Initial sync on login
  useEffect(() => {
    if (isLoggedIn) {
      const timer = setTimeout(doSync, 1000); // slight delay after login
      return () => clearTimeout(timer);
    }
  }, [isLoggedIn]);

  return {
    ...state,
    sync: doSync,
  };
}
