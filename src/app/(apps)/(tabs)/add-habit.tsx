import { Database } from "@/libs/supabase/database.types"
import { supabase } from "@/libs/supabase/supabase"
import { useSession } from "@/shared/contexts/AuthContext"
import { useRouter } from "expo-router"
import { useState } from "react"
import { StyleSheet, View } from "react-native"
import {
  Button,
  SegmentedButtons,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper"

const FREQUENCIES = ["daily", "weekly", "monthly"] as const
type Frequency = (typeof FREQUENCIES)[number]

export default function AddHabitScreen() {
  const { session } = useSession()
  const theme = useTheme()
  const router = useRouter()
  const [title, setTitle] = useState<string>("")
  const [description, setDescription] = useState<string>("")
  const [frequency, setFrequency] = useState<Frequency>("daily")
  const [error, setError] = useState<string | null>(null)
  const isDisableButton = !title || !description

  async function handleSubmit() {
    if (!session) return

    const habit: Database["public"]["Tables"]["habits"]["Insert"] = {
      user_id: session.user.id,
      title,
      description,
      frequency,
      streak_count: 0,
    }

    const { error } = await supabase.from("habits").insert(habit)
    if (error) {
      console.log(error)
      setError(error.message)
      return
    }

    router.back()
  }

  return (
    <View style={styles.container}>
      <TextInput
        label="Title"
        mode="outlined"
        style={styles.input}
        onChangeText={setTitle}
      />
      <TextInput
        label="Description"
        mode="outlined"
        style={styles.input}
        onChangeText={(desc) => setDescription(desc)}
      />
      <View style={styles.frequencyContainer}>
        <SegmentedButtons
          value={frequency}
          onValueChange={(freq) => setFrequency(freq)}
          buttons={FREQUENCIES.map((freq) => ({
            value: freq,
            label: freq[0].toUpperCase() + freq.slice(1),
          }))}
        />
      </View>
      <Button
        mode="contained"
        style={styles.button}
        disabled={isDisableButton}
        onPress={handleSubmit}
      >
        Add Habit
      </Button>
      {error && <Text style={{ color: theme.colors.error }}> {error}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
    justifyContent: "center",
  },

  input: {
    marginBottom: 16,
  },

  frequencyContainer: {
    marginBottom: 24,
  },

  button: {},
})
