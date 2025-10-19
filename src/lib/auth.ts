import { supabase } from './supabase'
import type { User, Session } from '@supabase/supabase-js'

export interface AuthState {
  user: User | null
  session: Session | null
  loading: boolean
}

// Authentication functions
export const signInWithGoogle = async () => {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`
      }
    })
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error signing in with Google:', error)
    return { data: null, error }
  }
}

export const signOut = async () => {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    return { error: null }
  } catch (error) {
    console.error('Error signing out:', error)
    return { error }
  }
}

export const getCurrentUser = async () => {
  try {
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error) throw error
    return { user, error: null }
  } catch (error) {
    console.error('Error getting current user:', error)
    return { user: null, error }
  }
}

export const getCurrentSession = async () => {
  try {
    const { data: { session }, error } = await supabase.auth.getSession()
    if (error) throw error
    return { session, error: null }
  } catch (error) {
    console.error('Error getting current session:', error)
    return { session: null, error }
  }
}

// Database functions
export const createBreathingSession = async (sessionData: Partial<import('./supabase').BreathingSession>) => {
  try {
    const { data, error } = await supabase
      .from('breathing_sessions')
      .insert([sessionData])
      .select()
      .single()
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error creating breathing session:', error)
    return { data: null, error }
  }
}

export const updateBreathingSession = async (sessionId: string, updates: Partial<import('./supabase').BreathingSession>) => {
  try {
    const { data, error } = await supabase
      .from('breathing_sessions')
      .update(updates)
      .eq('id', sessionId)
      .select()
      .single()
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error updating breathing session:', error)
    return { data: null, error }
  }
}

export const getBreathingSessions = async (userId: string, limit = 50) => {
  try {
    const { data, error } = await supabase
      .from('breathing_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('session_start', { ascending: false })
      .limit(limit)
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error getting breathing sessions:', error)
    return { data: null, error }
  }
}

export const addBreathingCycle = async (cycleData: Partial<import('./supabase').BreathingCycle>) => {
  try {
    const { data, error } = await supabase
      .from('breathing_cycles')
      .insert([cycleData])
      .select()
      .single()
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error adding breathing cycle:', error)
    return { data: null, error }
  }
}

export const recordEnvironmentalData = async (envData: Partial<import('./supabase').EnvironmentalData>) => {
  try {
    const { data, error } = await supabase
      .from('environmental_data')
      .insert([envData])
      .select()
      .single()
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error recording environmental data:', error)
    return { data: null, error }
  }
}

export const recordHeartRateData = async (hrData: Partial<import('./supabase').HeartRateData>) => {
  try {
    const { data, error } = await supabase
      .from('heart_rate_data')
      .insert([hrData])
      .select()
      .single()
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error recording heart rate data:', error)
    return { data: null, error }
  }
}

export const getUserStatistics = async (userId: string, startDate: string, endDate: string) => {
  try {
    const { data, error } = await supabase
      .from('user_statistics')
      .select('*')
      .eq('user_id', userId)
      .gte('date', startDate)
      .lte('date', endDate)
      .order('date', { ascending: false })
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error getting user statistics:', error)
    return { data: null, error }
  }
}

export const getUserDashboardData = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('user_dashboard_data')
      .select('*')
      .eq('user_id', userId)
      .single()
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error getting user dashboard data:', error)
    return { data: null, error }
  }
}

export const createUserGoal = async (goalData: Partial<import('./supabase').UserGoal>) => {
  try {
    const { data, error } = await supabase
      .from('user_goals')
      .insert([goalData])
      .select()
      .single()
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error creating user goal:', error)
    return { data: null, error }
  }
}

export const getUserGoals = async (userId: string, activeOnly = true) => {
  try {
    let query = supabase
      .from('user_goals')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    
    if (activeOnly) {
      query = query.eq('is_active', true)
    }
    
    const { data, error } = await query
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error getting user goals:', error)
    return { data: null, error }
  }
}

export const updateUserGoal = async (goalId: string, updates: Partial<import('./supabase').UserGoal>) => {
  try {
    const { data, error } = await supabase
      .from('user_goals')
      .update(updates)
      .eq('id', goalId)
      .select()
      .single()
    
    if (error) throw error
    return { data, error: null }
  } catch (error) {
    console.error('Error updating user goal:', error)
    return { data: null, error }
  }
}
