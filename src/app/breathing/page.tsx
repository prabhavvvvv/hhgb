'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '@/components/AuthProvider'
import { 
  createBreathingSession, 
  updateBreathingSession, 
  addBreathingCycle,
  recordHeartRateData,
  recordEnvironmentalData 
} from '@/lib/auth'

interface BreathingPattern {
  inhale: number
  hold: number
  exhale: number
}

const patterns = {
  relax: { inhale: 4, hold: 2, exhale: 6 },
  focus: { inhale: 4, hold: 4, exhale: 4 },
  sleep: { inhale: 4, hold: 0, exhale: 8 },
  energy: { inhale: 6, hold: 2, exhale: 2 }
}

export default function BreathingPage() {
  const { user } = useAuth()
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentPhase, setCurrentPhase] = useState(0)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [sessionTime, setSessionTime] = useState(0)
  const [cycleCount, setCycleCount] = useState(0)
  const [currentHeartRate, setCurrentHeartRate] = useState(72)
  const [adaptiveMode, setAdaptiveMode] = useState(true)
  const [currentPattern, setCurrentPattern] = useState<BreathingPattern>(patterns.relax)
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [heartRateHistory, setHeartRateHistory] = useState<number[]>([])
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const sessionIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const heartRateIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number | null>(null)

  const phases = ['inhale', 'hold', 'exhale'].filter(phase => 
    currentPattern[phase as keyof BreathingPattern] > 0
  )

  useEffect(() => {
    setTimeRemaining(currentPattern[phases[0] as keyof BreathingPattern])
  }, [currentPattern])

  useEffect(() => {
    // Simulate heart rate changes
    heartRateIntervalRef.current = setInterval(async () => {
      const variation = (Math.random() - 0.5) * 15
      const newHeartRate = Math.max(60, Math.min(120, currentHeartRate + variation))
      setCurrentHeartRate(newHeartRate)
      setHeartRateHistory(prev => [...prev, newHeartRate])

      // Record heart rate data if user is authenticated
      if (user) {
        await recordHeartRateData({
          user_id: user.id,
          recorded_at: new Date().toISOString(),
          heart_rate_bpm: newHeartRate,
          stress_level: getStressLevel(newHeartRate),
          activity_type: 'breathing',
          session_id: currentSessionId
        })
      }

      if (adaptiveMode && isPlaying) {
        adaptBreathingPattern(newHeartRate)
      }
    }, 2000)

    return () => {
      if (heartRateIntervalRef.current) {
        clearInterval(heartRateIntervalRef.current)
      }
    }
  }, [currentHeartRate, adaptiveMode, isPlaying, user, currentSessionId])

  const getStressLevel = (hr: number) => {
    if (hr >= 100) return 'high' as const
    if (hr >= 85) return 'moderate' as const
    return 'low' as const
  }

  const adaptBreathingPattern = (hr: number) => {
    const basePattern = { ...currentPattern }
    
    if (hr >= 100) {
      // High stress - slower, deeper breathing
      setCurrentPattern({
        inhale: Math.max(6, basePattern.inhale + 2),
        hold: Math.max(3, basePattern.hold + 1),
        exhale: Math.max(8, basePattern.exhale + 3)
      })
    } else if (hr >= 85) {
      // Moderate stress - slightly slower breathing
      setCurrentPattern({
        inhale: Math.max(5, basePattern.inhale + 1),
        hold: Math.max(2, basePattern.hold + 1),
        exhale: Math.max(6, basePattern.exhale + 2)
      })
    } else if (hr < 70) {
      // Low stress - can use faster patterns
      setCurrentPattern({
        inhale: Math.max(3, basePattern.inhale - 1),
        hold: Math.max(1, basePattern.hold - 1),
        exhale: Math.max(4, basePattern.exhale - 1)
      })
    }
  }

  const startSession = async () => {
    setIsPlaying(true)
    startTimeRef.current = Date.now()
    setCurrentPhase(0)
    setTimeRemaining(currentPattern[phases[0] as keyof BreathingPattern])
    setCycleCount(0)
    setHeartRateHistory([])

    // Create breathing session in database if user is authenticated
    if (user) {
      const { data, error } = await createBreathingSession({
        user_id: user.id,
        session_start: new Date().toISOString(),
        breathing_pattern: currentPattern,
        pattern_name: getCurrentPatternName(),
        adaptive_mode: adaptiveMode,
        stress_level_before: getStressLevel(currentHeartRate)
      })
      
      if (data && !error) {
        setCurrentSessionId(data.id)
      }
    }

    startBreathingCycle()
    startSessionTimer()
  }

  const stopSession = async () => {
    setIsPlaying(false)
    
    if (intervalRef.current) clearInterval(intervalRef.current)
    if (sessionIntervalRef.current) clearInterval(sessionIntervalRef.current)

    // Update session in database if user is authenticated
    if (user && currentSessionId) {
      await updateBreathingSession(currentSessionId, {
        session_end: new Date().toISOString(),
        total_duration_seconds: sessionTime,
        total_cycles: cycleCount,
        average_heart_rate: getAverageHeartRate(),
        min_heart_rate: getMinHeartRate(),
        max_heart_rate: getMaxHeartRate(),
        stress_level_after: getStressLevel(currentHeartRate)
      })
    }
  }

  const resetSession = () => {
    stopSession()
    setSessionTime(0)
    setCycleCount(0)
    setCurrentPhase(0)
    setCurrentSessionId(null)
  }

  const startBreathingCycle = () => {
    intervalRef.current = setInterval(() => {
      if (!isPlaying) return

      setTimeRemaining(prev => {
        if (prev <= 1) {
          nextPhase()
          return currentPattern[phases[(currentPhase + 1) % phases.length] as keyof BreathingPattern]
        }
        return prev - 1
      })
    }, 1000)
  }

  const startSessionTimer = () => {
    sessionIntervalRef.current = setInterval(() => {
      if (!isPlaying || !startTimeRef.current) return
      setSessionTime(Math.floor((Date.now() - startTimeRef.current) / 1000))
    }, 1000)
  }

  const nextPhase = async () => {
    const newPhase = (currentPhase + 1) % phases.length
    setCurrentPhase(newPhase)

    if (newPhase === 0) {
      const newCycleCount = cycleCount + 1
      setCycleCount(newCycleCount)

      // Record breathing cycle in database if user is authenticated
      if (user && currentSessionId) {
        await addBreathingCycle({
          session_id: currentSessionId,
          cycle_number: newCycleCount,
          inhale_duration: currentPattern.inhale,
          hold_duration: currentPattern.hold,
          exhale_duration: currentPattern.exhale,
          cycle_start: new Date(Date.now() - getCycleDuration()).toISOString(),
          cycle_end: new Date().toISOString(),
          heart_rate_at_start: heartRateHistory[heartRateHistory.length - 2] || currentHeartRate,
          heart_rate_at_end: currentHeartRate
        })
      }
    }
  }

  const getCurrentPatternName = () => {
    for (const [name, pattern] of Object.entries(patterns)) {
      if (pattern.inhale === currentPattern.inhale &&
          pattern.hold === currentPattern.hold &&
          pattern.exhale === currentPattern.exhale) {
        return name
      }
    }
    return 'custom'
  }

  const getAverageHeartRate = () => {
    if (heartRateHistory.length === 0) return currentHeartRate
    return heartRateHistory.reduce((sum, hr) => sum + hr, 0) / heartRateHistory.length
  }

  const getMinHeartRate = () => {
    if (heartRateHistory.length === 0) return currentHeartRate
    return Math.min(...heartRateHistory)
  }

  const getMaxHeartRate = () => {
    if (heartRateHistory.length === 0) return currentHeartRate
    return Math.max(...heartRateHistory)
  }

  const getCycleDuration = () => {
    return currentPattern.inhale + currentPattern.hold + currentPattern.exhale
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const getAdaptiveRecommendation = () => {
    if (currentHeartRate >= 100) {
      return "High stress detected. Using calming breathing pattern."
    } else if (currentHeartRate >= 85) {
      return "Moderate stress detected. Adjusting breathing rhythm."
    } else if (currentHeartRate < 70) {
      return "Low stress detected. Using energizing pattern."
    } else {
      return "Heart rate normal. Using standard breathing pattern."
    }
  }

  const getPhaseText = (phase: string) => {
    const phaseTexts = {
      inhale: 'Breathe In',
      hold: 'Hold',
      exhale: 'Breathe Out'
    }
    return phaseTexts[phase as keyof typeof phaseTexts]
  }

  const getPhaseClass = (phase: string) => {
    return phase === phases[currentPhase] ? 'scale-120' : 'scale-100'
  }

  return (
    <div className="min-h-screen text-white">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 text-shadow-lg">Breathing Exercises</h1>
          <p className="text-xl opacity-90">Control your breathing patterns and find your calm</p>
        </div>

        {/* Breathing App */}
        <div className="glass rounded-3xl p-8 mb-8">
          {/* Breathing Circle */}
          <div className="flex flex-col items-center mb-12">
            <div 
              className={`w-80 h-80 rounded-full glass border-4 border-white border-opacity-40 flex flex-col items-center justify-center transition-all duration-4000 ease-in-out shadow-2xl mb-8 ${getPhaseClass(phases[currentPhase])}`}
              style={{
                background: phases[currentPhase] === 'inhale' 
                  ? 'radial-gradient(circle, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.2) 100%)'
                  : phases[currentPhase] === 'exhale'
                  ? 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)'
                  : 'radial-gradient(circle, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 100%)'
              }}
            >
              <div className="text-3xl font-light text-center mb-4">
                {isPlaying ? getPhaseText(phases[currentPhase]) : 'Ready to Breathe'}
              </div>
              <div className="text-2xl opacity-80">
                {isPlaying ? `${timeRemaining}s` : ''}
              </div>
            </div>

            {/* Phase Indicators */}
            <div className="flex gap-4">
              {phases.map((phase, index) => (
                <div
                  key={phase}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentPhase 
                      ? 'bg-white bg-opacity-90 scale-130' 
                      : 'bg-white bg-opacity-30'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Session Info */}
          <div className="grid grid-cols-3 gap-8 mb-8">
            <div className="text-center glass rounded-2xl p-6">
              <div className="text-3xl font-bold mb-2">{formatTime(sessionTime)}</div>
              <div className="text-sm opacity-80">Session Time</div>
            </div>
            <div className="text-center glass rounded-2xl p-6">
              <div className="text-3xl font-bold mb-2">{cycleCount}</div>
              <div className="text-sm opacity-80">Cycles Completed</div>
            </div>
            <div className="text-center glass rounded-2xl p-6">
              <div className="text-3xl font-bold mb-2">{Math.round(currentHeartRate)}</div>
              <div className="text-sm opacity-80">Current BPM</div>
            </div>
          </div>

          {/* Controls */}
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            {/* Breathing Patterns */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-2xl font-semibold mb-6 text-center">Breathing Patterns</h3>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(patterns).map(([name, pattern]) => (
                  <button
                    key={name}
                    onClick={() => setCurrentPattern(pattern)}
                    className={`glass rounded-xl p-4 text-center transition-all duration-300 hover:bg-opacity-30 ${
                      currentPattern.inhale === pattern.inhale &&
                      currentPattern.hold === pattern.hold &&
                      currentPattern.exhale === pattern.exhale
                        ? 'bg-white bg-opacity-30 border-white border-opacity-60'
                        : ''
                    }`}
                  >
                    <div className="font-semibold capitalize mb-1">{name}</div>
                    <div className="text-sm opacity-80">
                      {pattern.inhale}-{pattern.hold}-{pattern.exhale}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Timing */}
            <div className="glass rounded-2xl p-6">
              <h3 className="text-2xl font-semibold mb-6 text-center">Custom Timing</h3>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Inhale: {currentPattern.inhale}s
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={currentPattern.inhale}
                    onChange={(e) => setCurrentPattern(prev => ({ ...prev, inhale: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white bg-opacity-20 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Hold: {currentPattern.hold}s
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={currentPattern.hold}
                    onChange={(e) => setCurrentPattern(prev => ({ ...prev, hold: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white bg-opacity-20 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Exhale: {currentPattern.exhale}s
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="15"
                    value={currentPattern.exhale}
                    onChange={(e) => setCurrentPattern(prev => ({ ...prev, exhale: parseInt(e.target.value) }))}
                    className="w-full h-2 bg-white bg-opacity-20 rounded-lg appearance-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4 mb-8">
            <button
              onClick={startSession}
              disabled={isPlaying}
              className="bg-green-500 bg-opacity-80 hover:bg-opacity-100 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 min-w-[150px] hover:transform hover:-translate-y-1"
            >
              Start
            </button>
            <button
              onClick={stopSession}
              disabled={!isPlaying}
              className="bg-red-500 bg-opacity-80 hover:bg-opacity-100 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 min-w-[150px] hover:transform hover:-translate-y-1"
            >
              Stop
            </button>
            <button
              onClick={resetSession}
              className="bg-orange-500 bg-opacity-80 hover:bg-opacity-100 text-white px-8 py-4 rounded-full text-lg font-semibold transition-all duration-300 min-w-[150px] hover:transform hover:-translate-y-1"
            >
              Reset
            </button>
          </div>

          {/* Adaptive Controls */}
          <div className="glass rounded-2xl p-6 text-center">
            <div className="mb-4">
              <label className="flex items-center justify-center gap-4 text-lg font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={adaptiveMode}
                  onChange={(e) => setAdaptiveMode(e.target.checked)}
                  className="w-6 h-6 rounded"
                />
                <span>Adaptive Mode</span>
              </label>
            </div>
            <div className="text-sm opacity-90">
              {adaptiveMode ? getAdaptiveRecommendation() : "Adaptive mode disabled. Using manual breathing patterns."}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
