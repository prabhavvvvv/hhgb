import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Database types
export interface Profile {
  id: string
  email: string
  full_name?: string
  avatar_url?: string
  created_at: string
  updated_at: string
  preferences?: any
  timezone?: string
}

export interface BreathingSession {
  id: string
  user_id: string
  session_start: string
  session_end?: string
  total_duration_seconds?: number
  total_cycles: number
  breathing_pattern: {
    inhale: number
    hold: number
    exhale: number
  }
  pattern_name?: string
  adaptive_mode: boolean
  average_heart_rate?: number
  min_heart_rate?: number
  max_heart_rate?: number
  stress_level_before?: 'low' | 'moderate' | 'high'
  stress_level_after?: 'low' | 'moderate' | 'high'
  notes?: string
  created_at: string
}

export interface BreathingCycle {
  id: string
  session_id: string
  cycle_number: number
  inhale_duration: number
  hold_duration: number
  exhale_duration: number
  cycle_start: string
  cycle_end?: string
  heart_rate_at_start?: number
  heart_rate_at_end?: number
  created_at: string
}

export interface EnvironmentalData {
  id: string
  user_id: string
  recorded_at: string
  temperature_celsius: number
  humidity_percentage: number
  air_quality_index?: number
  light_level_lux?: number
  noise_level_db?: number
  location_lat?: number
  location_lng?: number
  device_id?: string
  created_at: string
}

export interface HeartRateData {
  id: string
  user_id: string
  recorded_at: string
  heart_rate_bpm: number
  heart_rate_variability?: number
  stress_level?: 'low' | 'moderate' | 'high'
  activity_type?: string
  device_id?: string
  session_id?: string
  created_at: string
}

export interface UserStatistics {
  id: string
  user_id: string
  date: string
  total_breathing_sessions: number
  total_breathing_time_seconds: number
  total_cycles: number
  average_heart_rate?: number
  min_heart_rate?: number
  max_heart_rate?: number
  average_temperature?: number
  average_humidity?: number
  stress_level_distribution: {
    low: number
    moderate: number
    high: number
  }
  created_at: string
  updated_at: string
}

export interface UserGoal {
  id: string
  user_id: string
  goal_type: 'daily_sessions' | 'daily_time' | 'weekly_sessions' | 'stress_reduction'
  target_value: number
  current_value: number
  unit: string
  start_date: string
  end_date?: string
  is_active: boolean
  created_at: string
  updated_at: string
}
