import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import {
  SafeAreaProvider,
} from 'react-native-safe-area-context';
import StoreProvider from './src/providers/StoreProvider';
import RootNavigator from './src/navigation/RootNavigator';
import NavigationProvider from './src/providers/NavigationProvider';
import { didCrashOnPreviousExecution, getCrashlytics } from '@react-native-firebase/crashlytics';
import { getApp } from '@react-native-firebase/app';
import { CrashlyticsService } from './src/services/firebase/crashlytics';
import { useEffect } from 'react';
import AppProviders from './src/providers/AppProviders';


function App() {
  const isDarkMode = useColorScheme() === 'dark';
  useEffect(() => {

    const app = getApp();
    const crashlytics = getCrashlytics(app);
    const sameDefaultApp = getCrashlytics(getApp());

    console.log('Default app name:', crashlytics.app.name);
    console.log('Collection enabled:', crashlytics.isCrashlyticsCollectionEnabled);
    console.log('Same instance for default app:', sameDefaultApp === crashlytics);
    console.log('Firebase app:', app.name);
    console.log('Firebase project:', app.options.projectId);
    console.log('Application ID:', app.options.appId);

    CrashlyticsService.log('Testing Crashlytics startup logging');

    didCrashOnPreviousExecution(crashlytics)
      .then((crashed) => console.log('Crashed on previous execution:', crashed))
      .catch((err) => console.warn('didCrashOnPreviousExecution error:', err));
  }, []);

  return (
    <SafeAreaProvider style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AppProviders>
        <RootNavigator />
      </AppProviders>
    </SafeAreaProvider>
  );
}


export const AllProviders = () => {
  return (
    <SafeAreaProvider style={styles.container}>
      <StatusBar barStyle={'dark-content'} />
      <StoreProvider>
        <NavigationProvider>
          <RootNavigator />
        </NavigationProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1
  },
});

export default App;
