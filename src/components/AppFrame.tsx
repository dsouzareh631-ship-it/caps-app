import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Widest the app content gets. Phones are narrower than this, so they are
// unaffected; on iPad the app renders as a centered column instead of
// stretching edge to edge.
export const MAX_CONTENT_WIDTH = 640;

export function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <SafeAreaProvider>
      <View style={styles.outer}>
        <View style={styles.inner}>{children}</View>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: '#0a0f2e',
    alignItems: 'center',
  },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
  },
});
