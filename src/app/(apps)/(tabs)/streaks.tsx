import { Tables } from "@/libs/supabase/database.types"
import { supabase } from "@/libs/supabase/supabase"
import { useSession } from "@/shared/contexts/AuthContext"
import { useFocusEffect, useRouter } from "expo-router"
import { useCallback, useState } from "react"
import { ScrollView, StyleSheet, View } from "react-native"
import { Card, Text } from "react-native-paper"

export default function StreaksScreen() {
  const { session } = useSession()
  const router = useRouter()
  const [habits, setHabits] = useState<Array<Tables<"habits">>>([])
  const [habitCompletions, setHabitCompletions] = useState<
    Array<Tables<"habit_completions">>
  >([])

  useFocusEffect(
    useCallback(() => {
      // focused
      if (session) {
        getHabits()
        getHabitCompletions()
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

  async function getHabitCompletions() {
    const start = new Date()
    start.setHours(0, 0, 0, 0)

    const end = new Date(start)
    end.setDate(start.getDate() + 1)

    const { data, error } = await supabase
      .from("habit_completions")
      .select()
      .eq("user_id", session!.user.id)

    if (error || data == null) {
      console.log(`get habit_completions error: ${error.message}`)
      setHabitCompletions([])
    } else {
      setHabitCompletions(data)
    }
  }

  function getStreakData(habitId: string) {
    const sortedHabitCompletions = habitCompletions
      .filter((c) => c.habit_id === habitId)
      .sort(
        (a, b) =>
          new Date(a.habit_id).getTime() - new Date(b.habit_id).getTime(),
      )
    if (sortedHabitCompletions.length === 0) {
      return { streak: 0, bestStreak: 0, total: 0 }
    }

    let streak = 0 // 當前連續完成天數
    let bestStreak = 0 // 過去最佳連續天數
    let total = sortedHabitCompletions.length
    let lastDate: Date | null = null
    let currentStreak = 0 // 計算中間的連續天數

    sortedHabitCompletions.forEach((c) => {
      const date = new Date(c.created_at)
      if (lastDate) {
        // console.log(c.habit_id, date.getTime(), "=====", lastDate.getTime())
        const diff =
          (date.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
        if (diff <= 1.5) {
          currentStreak += 1
        } else {
          currentStreak = 1
        }
      } else {
        currentStreak = 1
      }
      if (currentStreak > bestStreak) bestStreak = currentStreak
      lastDate = date
      streak = currentStreak
    })

    return { streak, bestStreak, total }
  }

  const rankedHabit = habits
    .map((habit) => {
      const { streak, bestStreak, total } = getStreakData(habit.id)
      return { habit, bestStreak, streak, total }
    })
    .sort((a, b) => b.bestStreak - a.bestStreak)

  const badgeStyles = [
    styles.rankingBadge1,
    styles.rankingBadge2,
    styles.rankingBadge3,
  ]

  return (
    <View style={styles.container}>
      <Text style={styles.title} variant="headlineSmall">
        Habit Streaks
      </Text>

      {rankedHabit.length > 0 && (
        <View style={styles.rankingContainer}>
          <Text style={styles.rankingTitle}>🏅 Top Streaks</Text>
          {rankedHabit.slice(0, 3).map((item, index) => (
            <View key={item.habit.id} style={styles.rankingRow}>
              <View style={[styles.rankingBadge, badgeStyles[index]]}>
                <Text style={styles.rankingBadgeText}>{index + 1}</Text>
              </View>
              <Text style={styles.rankingHabit}> {item.habit.title}</Text>
              <Text style={styles.rankingStreak}> {item.bestStreak}</Text>
            </View>
          ))}
        </View>
      )}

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
        <ScrollView
          showsVerticalScrollIndicator={false}
          style={styles.container}
        >
          {rankedHabit.map(({ habit, bestStreak, streak, total }, index) => (
            <Card
              key={habit.id}
              style={[styles.card, index === 0 && styles.firstCard]}
            >
              <Card.Content>
                <Text variant="titleMedium" style={styles.habitTitle}>
                  {habit.title}
                </Text>
                <Text style={styles.habitDescription}>{habit.description}</Text>
                <View style={styles.statsRow}>
                  <View style={styles.statBadge}>
                    <Text style={styles.statBadgeText}>🔥 {streak}</Text>
                    <Text style={styles.statLabel}>Current</Text>
                  </View>

                  <View style={styles.statBadgeGold}>
                    <Text style={styles.statBadgeText}>🏆 {bestStreak}</Text>
                    <Text style={styles.statLabel}>Best</Text>
                  </View>

                  <View style={styles.statBadgeGreen}>
                    <Text style={styles.statBadgeText}>✔️ {total}</Text>
                    <Text style={styles.statLabel}>Total</Text>
                  </View>
                </View>
              </Card.Content>
            </Card>
          ))}
        </ScrollView>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },

  title: {
    fontWeight: "bold",
    marginBottom: 16,
  },

  card: {
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: "#fff",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },

  firstCard: {
    borderWidth: 2,
    borderColor: "#7c4dff",
  },

  habitTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 2,
  },

  habitDescription: {
    color: "#6c6c80",
    marginBottom: 8,
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    marginTop: 8,
  },

  statBadge: {
    backgroundColor: "#fff3e0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    minWidth: 60,
  },

  statBadgeGold: {
    backgroundColor: "#fffde7",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    minWidth: 60,
  },

  statBadgeGreen: {
    backgroundColor: "#e8f5e9",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    minWidth: 60,
  },

  statBadgeText: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#22223b",
  },
  statLabel: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
    fontWeight: "500",
  },

  rankingContainer: {
    marginBottom: 24,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },

  rankingTitle: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 12,
    color: "#7c4dff",
    letterSpacing: 0.05,
  },

  rankingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingBottom: 8,
  },

  rankingBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    backgroundColor: "#e0e0e0",
  },

  rankingBadge1: {
    backgroundColor: "#ffd700",
  },
  rankingBadge2: {
    backgroundColor: "#c0c0c0",
  },
  rankingBadge3: {
    backgroundColor: "#cd7f32",
  },

  rankingBadgeText: {
    fontWeight: "bold",
    color: "#fff",
    fontSize: 15,
  },

  rankingHabit: {
    flex: 1,
    fontSize: 15,
    color: "#333",
    fontWeight: "600",
  },

  rankingStreak: {
    fontSize: 14,
    color: "#7c4dff",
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
