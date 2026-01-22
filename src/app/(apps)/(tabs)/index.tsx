import { HabitCard } from "@/features/tabs/components/HabitCard"
import { Tables } from "@/libs/supabase/database.types"
import { supabase } from "@/libs/supabase/supabase"
import { useSession } from "@/shared/contexts/AuthContext"
import { useFocusEffect, useRouter } from "expo-router"
import { useCallback, useEffect, useState } from "react"
import { ScrollView, StyleSheet, View } from "react-native"
import { Button, Text } from "react-native-paper"

export default function Index() {
  const { session, signOut } = useSession()
  const router = useRouter()
  const [habits, setHabits] = useState<Array<Tables<"habits">>>([])
  const [todayCompletedHabitIds, setTodayCompletedHabitIds] = useState<
    Array<string>
  >([])

  const refreshHabitInfo = useCallback(() => {
    if (session) {
      getHabitIdsTodayCompletion()
      getHabits()
    }
  }, [session])

  useEffect(() => {
    if (session) {
      getHabitIdsTodayCompletion()
    }
  }, [session])

  useFocusEffect(
    useCallback(() => {
      // focused
      if (session) {
        getHabits()
      }

      return () => {
        // console.log("this route now unfocused")
      }
    }, [session]),
  )

  async function getHabits() {
    const { data, error } = await supabase
      .from("habits")
      .select()
      .eq("user_id", session!.user.id)

    if (error || data == null) {
      setHabits([])
    } else {
      setHabits(data)
    }
  }

  async function getHabitIdsTodayCompletion() {
    const start = new Date()
    start.setHours(0, 0, 0, 0)

    const end = new Date(start)
    end.setDate(start.getDate() + 1)

    const { data, error } = await supabase
      .from("habit_completions")
      .select()
      .eq("user_id", session!.user.id)
      .gte("created_at", start.toISOString())
      .lt("created_at", end.toISOString())

    if (error || data == null) {
      console.log(`get habit_completions error: ${error.message}`)
      setTodayCompletedHabitIds([])
    } else {
      setTodayCompletedHabitIds(data.map((completion) => completion.habit_id))
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.title}>
          Today's Habits.
        </Text>
        <Button mode="text" onPress={signOut} icon="logout">
          Sign Out
        </Button>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {habits.length === 0 ? (
          <View style={styles.emptyState}>
            <Text
              style={styles.emptyStateText}
              onPress={() => router.push("/add-habit")}
            >
              No Habits yet. Add your first Habit!
            </Text>
          </View>
        ) : (
          habits.map((habit) => (
            <HabitCard
              key={habit.id}
              refreshHabitInfo={refreshHabitInfo}
              todayCompletedHabitIds={todayCompletedHabitIds}
              {...habit}
            />
          ))
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },

  title: {
    fontWeight: "bold",
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyStateText: {
    color: "#666666",
  },
})
