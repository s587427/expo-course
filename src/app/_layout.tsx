import { Stack } from "expo-router"
// 手勢操作
import { GestureHandlerRootView } from "react-native-gesture-handler"
// Material Design 主題 Provider：讓 Paper 組件（Button、TextInput）有美觀樣式
import { MD3LightTheme, PaperProvider } from "react-native-paper"
// 安全區域 Provider：自動避開 iPhone 瀏海、Android 狀態列、底部 Home 鍵
import { StatusBar } from "expo-status-bar"
import { SafeAreaProvider } from "react-native-safe-area-context"
import SessionProvider from "../shared/contexts/AuthContext"
export default function RootLayout() {
  return (
    <GestureHandlerRootView>
      <SessionProvider>
        <PaperProvider theme={MD3LightTheme}>
          <SafeAreaProvider>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false }}>
              <Stack.Screen name="(apps)"></Stack.Screen>
              <Stack.Screen
                name="auth"
                options={{
                  headerShown: true,
                  headerStyle: { backgroundColor: "#f5f5f5" },
                }}
              ></Stack.Screen>
            </Stack>
          </SafeAreaProvider>
        </PaperProvider>
      </SessionProvider>
    </GestureHandlerRootView>
  )
}
