import { PropsWithChildren } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import StoreProvider from './StoreProvider';
import NavigationProvider from './NavigationProvider';
import { ToastProvider } from './ToastProvider';

export default function AppProviders({ children }: PropsWithChildren) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StoreProvider>
          <NavigationProvider>
            <BottomSheetModalProvider>
              <ToastProvider>{children}</ToastProvider>
            </BottomSheetModalProvider>
          </NavigationProvider>
        </StoreProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}