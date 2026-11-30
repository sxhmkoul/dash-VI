import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'app.dashvi.horizon',
  appName: 'dash-VI',
  webDir: 'dist',
  ios: { contentInset: 'never', backgroundColor: '#1E1433' },
  plugins: {
    LocalNotifications: { iconColor: '#FF5FA2' },
  },
}

export default config
