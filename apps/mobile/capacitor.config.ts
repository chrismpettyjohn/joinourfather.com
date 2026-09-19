import type { CapacitorConfig } from '@capacitor/cli';

/**
 * The native shell. It ships no code of its own: `webDir` points at the built
 * browser app and `cap copy` moves that bundle into the native projects.
 *
 * `webDir` said `../web/build` and vite writes to `../web/dist`, so `cap copy`
 * failed with "Could not find the web assets directory" - the shell could never
 * have been built.
 */
const config: CapacitorConfig = {
  appId: 'com.ourfather.app',
  appName: 'Our Father',
  webDir: '../web/dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
