import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import 'react-native-reanimated';

// 1. 引入 Firebase Messaging
import messaging from '@react-native-firebase/messaging';
import { Alert } from 'react-native';

import { useColorScheme } from '@/hooks/useColorScheme';

// 2. 註冊背景訊息處理器 (必須放在元件定義外面，且是最頂層)
// 這是處理當 App 關閉或在背景時收到通知的核心邏輯
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('App 在背景/關閉狀態收到通知:', remoteMessage);
  // 這裡不能使用 Alert，只能做背景任務，例如更新本地資料庫
});

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [loaded] = useFonts({
    SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf'),
  });

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }

    // 3. 設定 FCM 監聽
    // 這裡處理的是 App 「開著」或「剛被點開」的情況
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('App 前景收到通知:', remoteMessage);
      // 如果需要在全局彈出訊息，可以在這裡實作
    });

    return unsubscribe;
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
