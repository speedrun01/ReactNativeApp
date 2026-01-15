import { Image, StyleSheet, Platform, TouchableOpacity, Linking, Button, View, Text, Alert} from 'react-native';
import React, { useEffect } from 'react'; // 1. 引入 useEffect

// 2. 引入 Firebase Messaging
import messaging from '@react-native-firebase/messaging';

import { HelloWave } from '@/components/HelloWave';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

export default function HomeScreen() {
  // --- 新增通知邏輯開始 ---
  useEffect(() => {
    // A. 請求通知權限
    const requestUserPermission = async () => {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('Authorization status:', authStatus);
        getFCMToken(); // 權限允許後取得 Token
      }
    };

    // B. 取得裝置 Token (這串要給 .NET Server 用)
    const getFCMToken = async () => {
      try {
        const token = await messaging().getToken();
        console.log('----- FCM Device Token -----');
        console.log(token);
        console.log('----------------------------');
      } catch (error) {
        console.log('取得 Token 失敗:', error);
      }
    };

    // C. 前景接收監聽 (App 打開時)
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      Alert.alert(
        remoteMessage.notification?.title || '新通知',
        remoteMessage.notification?.body || '收到訊息內容'
      );
    });

    // D. 點擊背景通知開啟 App 的處理
    messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('從背景點擊通知開啟 App:', remoteMessage.notification);
    });

    requestUserPermission();

    return unsubscribe; // 清除監聽器
  }, []);
  // --- 新增通知邏輯結束 ---

  const onPressButton = () => {
    Linking.openURL('https://website.com')
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">設備總覽</ThemedText>
        <HelloWave />
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 1: Try it</ThemedText>
        <ThemedText>
          Edit <ThemedText type="defaultSemiBold">app/(tabs)/index.tsx</ThemedText> to see changes.
          Press{' '}
          <ThemedText type="defaultSemiBold">
            {Platform.select({
              ios: 'cmd + d',
              android: 'cmd + m',
              web: 'F12'
            })}
          </ThemedText>{' '}
          to open developer tools.
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 2: Explore</ThemedText>
        <ThemedText>
          Tap the Explore tab to learn more about what's included in this starter app.
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 3: Get a fresh start</ThemedText>
        <ThemedText>
          When you're ready, run{' '}
          <ThemedText type="defaultSemiBold">npm run reset-project</ThemedText> to get a fresh{' '}
          <ThemedText type="defaultSemiBold">app</ThemedText> directory. This will move the current{' '}
          <ThemedText type="defaultSemiBold">app</ThemedText> to{' '}
          <ThemedText type="defaultSemiBold">app-example</ThemedText>.
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.container}>
        <Button onPress={() => Linking.openURL('https://website.com')} title="Press Me"/>
        <Image style={styles.card}>
          
        </Image>
        <Image style={styles.card}>

        </Image>
        <TouchableOpacity onPress={onPressButton}>
          <View style={styles.button}>
            <Text style={styles.buttonText}>TouchableOpacity</Text>
          </View>
        </TouchableOpacity>

      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  card: {
    width: '45%',
    height: 150,
    backgroundColor: '#A1CEDC',
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  button: {
    marginBottom: 30,
    width: 260,
    alignItems: 'center',
    backgroundColor: '#2196F3',
  },
  buttonText: {
    textAlign: 'center',
    padding: 20,
    color: 'white',
  },
});
