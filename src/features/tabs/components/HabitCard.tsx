import { Tables } from "@/libs/supabase/database.types"
import { supabase } from "@/libs/supabase/supabase"
import { useSession } from "@/shared/contexts/AuthContext"

import { MaterialCommunityIcons } from "@expo/vector-icons"
import { useRef } from "react"
import { StyleSheet, View } from "react-native"
import ReanimatedSwipeable, {
  SwipeableMethods,
} from "react-native-gesture-handler/ReanimatedSwipeable"
import { Surface, Text } from "react-native-paper"

type HabitCardProps = Tables<"habits"> & {
  refreshHabitInfo: () => void
  todayCompletedHabitIds: Array<string>
}

export function HabitCard({
  refreshHabitInfo,
  todayCompletedHabitIds,
  ...habit
}: HabitCardProps) {
  const { session } = useSession()
  const swipeableRef = useRef<SwipeableMethods | null>(null)

  const isTodayCompleted = todayCompletedHabitIds.includes(habit.id)

  function renderLeftActions() {
    return (
      <View style={styles.swipeActionLeft}>
        <MaterialCommunityIcons
          name="trash-can-outline"
          size={32}
          color={"#fff"}
        />
      </View>
    )
  }

  function renderRightActions() {
    return (
      <View style={styles.swipeActionRight}>
        {isTodayCompleted ? (
          <Text style={{ color: "#fff" }}>Completed</Text>
        ) : (
          <MaterialCommunityIcons
            name="check-circle-outline"
            size={32}
            color={"#fff"}
          />
        )}
      </View>
    )
  }

  async function handleDeleteHabit() {
    const { error } = await supabase.from("habits").delete().eq("id", habit.id)
    if (error) {
      console.log(`error: ${error.message}`)
    }
  }

  async function handleCompleteHabit() {
    if (session == null || isTodayCompleted) return

    const currentDate = new Date().toISOString()
    const { error: createHabitCompletionsError } = await supabase
      .from("habit_completions")
      .insert({
        habit_id: habit.id,
        user_id: session.user.id,
        created_at: currentDate,
      })
    if (createHabitCompletionsError) {
      console.log(
        `create habit_completions error: ${createHabitCompletionsError.message}`,
      )
      return
    }

    // update streak count
    const { error: updateHabitsError } = await supabase
      .from("habits")
      .update({
        streak_count: habit.streak_count + 1,
        last_completed: currentDate,
      })
      .eq("id", habit.id)

    if (updateHabitsError) {
      console.log(`update habits error: ${updateHabitsError.message}`)
    }
  }

  return (
    <ReanimatedSwipeable
      ref={swipeableRef}
      overshootLeft={false}
      overshootRight={false}
      renderLeftActions={renderLeftActions}
      renderRightActions={renderRightActions}
      onSwipeableOpen={(direction) => {
        const handlerPromise =
          direction === "right"
            ? handleDeleteHabit()
            : direction === "left"
              ? handleCompleteHabit()
              : null

        if (handlerPromise) {
          handlerPromise.then(() => refreshHabitInfo())
        }
        swipeableRef.current?.close()
      }}
    >
      <Surface
        style={[styles.card, isTodayCompleted && styles.cardCompleted]}
        elevation={0}
      >
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{habit.title}</Text>
          <Text style={styles.cardDescription}>{habit.description}</Text>
          <View style={styles.cardFooter}>
            <View style={styles.streakBadge}>
              <MaterialCommunityIcons name="fire" size={18} color={"#ff9800"} />
              <Text style={styles.streakText}>
                {habit.streak_count} day streak
              </Text>
            </View>

            <View style={styles.frequencyBadge}>
              <Text style={styles.frequencyText}>
                {habit.frequency[0].toLocaleUpperCase() +
                  habit.frequency.slice(1)}
              </Text>
            </View>
          </View>
        </View>
      </Surface>
    </ReanimatedSwipeable>
  )
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 18,
    borderRadius: 18,
    backgroundColor: "#f7f2fa",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },

  cardCompleted: {
    opacity: 0.6,
  },

  cardContent: {
    padding: 20,
  },

  cardTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
    color: "#22223b",
  },

  cardDescription: {
    fontSize: 15,
    marginBottom: 16,
    color: "#6c6c80",
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  streakBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff3e0",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  streakText: {
    marginLeft: 6,
    color: "#ff9800",
    fontWeight: "bold",
    fontSize: 14,
  },

  frequencyBadge: {
    backgroundColor: "#ede7f6",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },

  frequencyText: {
    color: "#7c4dff",
    fontWeight: "bold",
    fontSize: 14,
    // textTransform: "uppercase",
  },

  swipeActionLeft: {
    justifyContent: "center",
    flex: 1,
    backgroundColor: "#e53935",
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingLeft: 16,
  },
  swipeActionRight: {
    justifyContent: "center",
    alignItems: "flex-end",
    flex: 1,
    backgroundColor: "#4caf50",
    borderRadius: 18,
    marginBottom: 18,
    marginTop: 2,
    paddingRight: 16,
  },
})
