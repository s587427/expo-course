import { Redirect, Slot } from "expo-router"
import { Text } from "react-native-paper"
import { useSession } from "../../shared/contexts/AuthContext"

export default function TabsLayout() {
  const { session, isLoading } = useSession()

  // You can keep the splash screen open, or render a loading screen like we do here.
  if (isLoading) {
    return <Text>Loading...</Text>
  }

  if (!isLoading && session == null) {
    // On web, static rendering will stop here as the user is not authenticated
    // in the headless Node process that the pages are rendered in.
    return <Redirect href="/auth" />
  }

  return <Slot />
}
