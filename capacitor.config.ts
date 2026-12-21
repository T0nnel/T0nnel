import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.tonnel.growthtracker",
  appName: "TONNEL 2027",
  webDir: "dist/public",
  server: {
    androidScheme: "https",
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      backgroundColor: "#e6eee8",
      style: "LIGHT",
    },
  },
};

export default config;
