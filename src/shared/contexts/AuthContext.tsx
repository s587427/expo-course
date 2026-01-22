import { supabase } from "@/libs/supabase/supabase"
import { Session } from "@supabase/supabase-js"
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type PropsWithChildren,
} from "react"
import { Alert } from "react-native"

type AuthContextType = {
  session: Session | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<string | null>
  signUp: (email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

// This hook can be used to access the user info.
export function useSession() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error("useSession must be wrapped in a <SessionProvider />")
  }

  return value
}

export default function SessionProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  // Fetch the session once, and subscribe to auth state changes
  useEffect(() => {
    const fetchSession = async () => {
      setIsLoading(true)
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession()
      if (error) {
        console.error("Error fetching session:", error)
      }
      setSession(session)
      setIsLoading(false)
    }
    fetchSession()
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log("Auth state changed:", { event: _event, session })
      setSession(session)
    })
    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe()
    }
  }, [])

  // Fetch the profile when the session changes
  useEffect(() => {
    // const fetchProfile = async () => {
    //   setIsLoading(true)
    //   if (session) {
    //     const { data } = await supabase
    //       .from('profiles')
    //       .select('*')
    //       .eq('id', session.user.id)
    //       .single()
    //     setProfile(data)
    //   } else {
    //     setProfile(null)
    //   }
    //   setIsLoading(false)
    // }
    // fetchProfile()
  }, [session])

  async function signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    })

    return error?.message ?? null
  }

  async function signUp(email: string, password: string) {
    const {
      data: { session },
      error,
    } = await supabase.auth.signUp({
      email: email,
      password: password,
    })

    return error?.message ?? null
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) {
      Alert.alert("error: ", error.message)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        isLoading,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
