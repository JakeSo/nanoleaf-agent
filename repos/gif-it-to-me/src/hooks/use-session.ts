'use client'

import { useState, useEffect } from 'react'
import { generateSessionId } from '@/lib/utils'

const SESSION_KEY = 'gif_meme_game_session'

export function useSession() {
  const [sessionId, setSessionId] = useState<string | null>(null)

  useEffect(() => {
    // Try to get existing session from localStorage
    const existingSession = localStorage.getItem(SESSION_KEY)
    
    if (existingSession) {
      setSessionId(existingSession)
    } else {
      // Create new session if none exists
      const newId = generateSessionId()
      localStorage.setItem(SESSION_KEY, newId)
      setSessionId(newId)
    }
  }, [])

  return { sessionId }
}