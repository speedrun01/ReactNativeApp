import { StyleSheet, Image, Platform, Text, TextInput, View, Button } from 'react-native';
import React, { useEffect, useState } from 'react';
import * as SignalR from '@microsoft/signalr';

import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { IconSymbol } from '@/components/ui/IconSymbol';

export default function ExploreScreen() {
  const [hubConnection, setHubConnection] = useState<SignalR.HubConnection | null>(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [message, setMessage] = useState('');
  
  useEffect(() => {
    const connection = new SignalR.HubConnectionBuilder()
      .withUrl("http://192.168.0.112:5000/dashboardmc", {
        skipNegotiation: true,
        transport: SignalR.HttpTransportType.WebSockets
      })
      .configureLogging(SignalR.LogLevel.Information)
      .build();

    const startConnection = async () => {
      try {
        await connection.start();
        console.log('Connected to SignalR!');
        setHubConnection(connection);

        // 訂閱伺服器消息
        connection.on("ReceiveMachineStatus", (data) => {
          console.log("Received data from dashboardmc:", data);
          setDashboardData(data);
        });
      } catch (error) {
        console.error("SignalR Connection Error:", error);
      }
    };

    startConnection();

    return () => {
      connection.stop();
    };
  }, []);

  const sendMessage = async () => {
    if (hubConnection && message.trim() !== '') {
      try {
        await hubConnection.invoke("ProcessStatus", message);
        console.log("Message sent:", message);
        setMessage('');
      } catch (error) {
        console.error("Send message error:", error);
      }
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#D0D0D0', dark: '#353636' }}
      headerImage={
        <IconSymbol
          size={310}
          color="#808080"
          name="chevron.left.forwardslash.chevron.right"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Explore SignalR</ThemedText>
      </ThemedView>
      <View style={{ backgroundColor: '#ADD8E6' }}>
        <Text>Received Data:</Text>
        <Text>{JSON.stringify(dashboardData, null, 2)}</Text>
      </View>
      <View>
        <Text>Send SignalR Message</Text>
        <TextInput
          value={message}
          onChangeText={setMessage}
          placeholder="Enter message"
          style={{ backgroundColor: 'lightgray', borderWidth: 1, marginVertical: 10, padding: 5 }}
        />
        <Button title="Send" onPress={sendMessage} />
      </View>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#808080',
    bottom: -90,
    left: -35,
    position: 'absolute',
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
});
