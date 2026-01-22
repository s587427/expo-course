import { useEffect, useState } from "react"
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native"

import { useSession } from "@/shared/contexts/AuthContext"
import { useRouter } from "expo-router"
import { Button, Text, TextInput, useTheme } from "react-native-paper"

export default function AuthScreen() {
  const [isSignUp, setIsSignUp] = useState<boolean>(false)
  const [email, setEmail] = useState<string>("")
  const [password, setPassword] = useState<string>("")
  const [error, setError] = useState<string | null>("")
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false)

  const theme = useTheme()
  const router = useRouter()

  const { signIn, signUp, session, isLoading } = useSession()

  useEffect(() => {
    if (session) {
      router.replace("/")
    }
  }, [session])

  function handleSwitchMode() {
    setIsSignUp((preVal) => !preVal)
  }

  async function handleAuth() {
    if (!email || !password) {
      setError("Email and Password are required.")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.")
      return
    }

    setIsAuthLoading(true)

    const error = isSignUp
      ? await signUp(email, password)
      : await signIn(email, password)

    setIsAuthLoading(false)

    if (error) {
      setError(error)
      return
    }
    setError(null)
    router.replace("/")
  }

  return isLoading ? (
    <Text>Loading...</Text>
  ) : (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text style={styles.title} variant="headlineMedium">
          {isSignUp ? "Create Account" : "Welcome Back"}
        </Text>

        <TextInput
          label="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="exmaple@gmail.com"
          mode="outlined"
          style={styles.input}
          onChangeText={setEmail}
        />

        <TextInput
          label="Password"
          autoCapitalize="none"
          mode="outlined"
          style={styles.input}
          secureTextEntry
          onChangeText={setPassword}
        />

        {error && <Text style={{ color: theme.colors.error }}> {error}</Text>}

        <Button mode="contained" style={styles.button} onPress={handleAuth}>
          {isSignUp ? "Sign Up" : "Sign In"}
        </Button>

        <Button
          mode="text"
          onPress={handleSwitchMode}
          style={styles.switchModeButton}
          loading={isAuthLoading}
        >
          {isSignUp
            ? "Already have an account? Sign In"
            : "Don't have an account? Sign Up"}
        </Button>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
  },
  title: {
    textAlign: "center",
    marginBottom: 24,
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
  switchModeButton: {
    marginTop: 16,
  },
})
