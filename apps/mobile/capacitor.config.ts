import type {CapacitorConfig} from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.parishhaven.app',
  appName: 'Parish Haven',
  webDir: '../web/build',
  server: {
    androidScheme: 'https',
  },
};

export default config;
