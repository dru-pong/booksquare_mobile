/**
 * BookSquare Mobile — Entry Point
 *
 * Wraps with AuthProvider → SyncProvider → OfflineBanner → RootNavigator.
 * Sync starts automatically after login and on connectivity changes.
 */

import React from "react";
import { StatusBar, View } from "react-native";
import { AuthProvider } from "./src/contexts/AuthContext";
import { SyncProvider, useSyncContext } from "./src/contexts/SyncContext";
import { RootNavigator } from "./src/navigation";
import { OfflineBanner } from "./src/components";
import { Colors } from "./src/constants/theme";

function AppInner() {
  const { isOnline } = useSyncContext();
  return (
    <View style={{ flex: 1 }}>
      <OfflineBanner visible={!isOnline} />
      <RootNavigator />
    </View>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SyncProvider>
        <StatusBar barStyle="dark-content" backgroundColor={Colors.surface} />
        <AppInner />
      </SyncProvider>
    </AuthProvider>
  );
}
