import React, { createContext, useContext } from "react";
import { useSync } from "../hooks";
import { useAuth } from "./AuthContext";

interface SyncContextType {
  isSyncing: boolean;
  isOnline: boolean;
  lastSyncAt: number | null;
  lastSyncResult: string | null;
  sync: () => Promise<any>;
}

const SyncContext = createContext<SyncContextType>({
  isSyncing: false,
  isOnline: true,
  lastSyncAt: null,
  lastSyncResult: null,
  sync: async () => {},
});

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const { isLoggedIn } = useAuth();
  const syncState = useSync(isLoggedIn);

  return (
    <SyncContext.Provider value={syncState}>
      {children}
    </SyncContext.Provider>
  );
}

export function useSyncContext(): SyncContextType {
  return useContext(SyncContext);
}
