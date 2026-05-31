/**
 * WatermelonDB-compatible sync service.
 *
 * Talks to Django's POST /api/sync/ endpoint.
 * Protocol:
 *   1. Send last_pulled_at timestamp + local changes
 *   2. Receive server changes + new timestamp
 *   3. Apply server changes to local DB
 *
 * For BookSquare (single user), we keep it simple:
 *   - Pull: fetch all changes from server since last sync
 *   - Push: send local changes to server
 *   - Conflict resolution: server wins (last-write-wins)
 *
 * The sync state (last_pulled_at) is stored in AsyncStorage
 * since WatermelonDB LokiJS adapter doesn't need a separate table for this.
 */

import * as SecureStore from "expo-secure-store";
import { syncAPI } from "../api";

const LAST_SYNC_KEY = "booksquare_last_sync_at";

export interface SyncResult {
  success: boolean;
  pulled: number;
  pushed: number;
  timestamp: number | null;
  error?: string;
}

/**
 * Run a full sync cycle: push local changes, pull server changes.
 *
 * @param localChanges — changes from the local DB to push (optional)
 * @returns SyncResult with counts and status
 */
export async function runSync(
  localChanges?: Record<string, { created: any[]; updated: any[]; deleted: string[] }>
): Promise<SyncResult> {
  try {
    // Get last sync timestamp
    const lastSyncStr = await SecureStore.getItemAsync(LAST_SYNC_KEY);
    const lastPulledAt = lastSyncStr ? parseInt(lastSyncStr, 10) : 0;

    // Call sync endpoint
    const { data } = await syncAPI.sync(lastPulledAt, localChanges || {});

    // Count pulled changes
    let pulledCount = 0;
    const changes = data.changes || {};
    for (const table of Object.keys(changes)) {
      const tableChanges = changes[table];
      pulledCount += (tableChanges.created || []).length;
      pulledCount += (tableChanges.updated || []).length;
      pulledCount += (tableChanges.deleted || []).length;
    }

    // Count pushed changes
    let pushedCount = 0;
    if (localChanges) {
      for (const table of Object.keys(localChanges)) {
        const tc = localChanges[table];
        pushedCount += (tc.created || []).length;
        pushedCount += (tc.updated || []).length;
        pushedCount += (tc.deleted || []).length;
      }
    }

    // Save new timestamp
    if (data.timestamp) {
      await SecureStore.setItemAsync(LAST_SYNC_KEY, String(data.timestamp));
    }

    // Log any push errors
    if (data.push_errors && data.push_errors.length > 0) {
      console.warn("Sync push errors:", data.push_errors);
    }

    return {
      success: true,
      pulled: pulledCount,
      pushed: pushedCount,
      timestamp: data.timestamp || null,
    };
  } catch (err: any) {
    return {
      success: false,
      pulled: 0,
      pushed: 0,
      timestamp: null,
      error: err.message || "Sync failed",
    };
  }
}

/** Get last sync timestamp */
export async function getLastSyncTimestamp(): Promise<number | null> {
  const val = await SecureStore.getItemAsync(LAST_SYNC_KEY);
  return val ? parseInt(val, 10) : null;
}

/** Clear sync state (for logout) */
export async function clearSyncState(): Promise<void> {
  await SecureStore.deleteItemAsync(LAST_SYNC_KEY);
}
