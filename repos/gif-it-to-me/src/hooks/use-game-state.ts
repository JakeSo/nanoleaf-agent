'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { GameService, RealtimeService } from '@/lib/game-service'
import type { Game, GamePlayer, Round, GifCard, CaptionCard, RoundSubmission } from '@/lib/types'

export function useGameState(gameId: string, sessionId: string) {
  const [game, setGame] = useState<Game | null>(null)
  const [players, setPlayers] = useState<GamePlayer[]>([])
  const [currentRound, setCurrentRound] = useState<Round | null>(null)
  const [caption, setCaption] = useState<CaptionCard | null>(null)
  const [playerHand, setPlayerHand] = useState<GifCard[]>([])
  const [submissions, setSubmissions] = useState<RoundSubmission[]>([])
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)

  // Helper to determine if current player is the judge
  const isJudge = currentRound?.judge_session_id === sessionId
  const currentPlayer = players.find(p => p.session_id === sessionId)

  // Load initial game state
  useEffect(() => {
    if (!gameId || !sessionId) return

    loadGameState()
  }, [gameId, sessionId])

  // Monitor game state changes and reload round if needed
  useEffect(() => {
    // If game is in progress but we don't have a round, try to load it
    if (game?.status === 'in_progress' && !currentRound && !loading) {
      console.log('Game is in progress but no round found, reloading...')
      loadCurrentRound()
    }
  }, [game?.status, currentRound, loading])

  // Set up real-time subscriptions
  useEffect(() => {
    if (!gameId) return

    const cleanup = RealtimeService.subscribeToGame(gameId, {
      onGameUpdate: (updatedGame) => {
        setGame(updatedGame)
        // When game status changes to in_progress, reload the current round
        if (updatedGame.status === 'in_progress' && !currentRound) {
          loadCurrentRound()
        }
      },
      onPlayersUpdate: (updatedPlayers) => {
        setPlayers(updatedPlayers)
      },
      onRoundUpdate: (updatedRound) => {
        setCurrentRound(updatedRound)
        loadRoundData(updatedRound)
      }
    })

    // Subscribe to round submissions
    const submissionsChannel = supabase
      .channel(`submissions-${gameId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'round_submissions',
      }, async () => {
        if (currentRound) {
          await loadRoundSubmissions(currentRound.id)
          // Check if all submissions are in and transition to judging
          await checkSubmissionsComplete(currentRound.id, gameId)
        }
      })
      .subscribe()

    return () => {
      cleanup()
      supabase.removeChannel(submissionsChannel)
    }
  }, [gameId, currentRound?.id])

  const loadGameState = async () => {
    try {
      setLoading(true)

      // Load game data
      const { data: gameData, error: gameError } = await supabase
        .from('games')
        .select('*')
        .eq('id', gameId)
        .single()

      if (!gameError && gameData) {
        setGame(gameData)
      }

      // Load players
      const playersData = await GameService.getGamePlayers(gameId)
      setPlayers(playersData)

      // Load player's hand
      const handData = await GameService.getPlayerHand(gameId, sessionId)
      setPlayerHand(handData)

      // Load current round
      await loadCurrentRound()

    } catch (error) {
      console.error('Error loading game state:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadCurrentRound = async () => {
    try {
      const { data: roundData, error } = await supabase
        .from('rounds')
        .select('*')
        .eq('game_id', gameId)
        .order('round_number', { ascending: false })
        .limit(1)
        .maybeSingle() // Use maybeSingle() instead of single() to handle 0 rows gracefully

      // If there's an error other than "no rows", throw it
      if (error) throw error

      // If no round exists yet (game hasn't started), that's okay
      if (!roundData) {
        setCurrentRound(null)
        return
      }

      setCurrentRound(roundData)
      await loadRoundData(roundData)
    } catch (error) {
      console.error('Error loading current round:', error)
    }
  }

  const loadRoundData = async (round: Round) => {
    try {
      // Load caption
      if (round.caption_card_id) {
        const { data: captionData, error: captionError } = await supabase
          .from('caption_cards')
          .select('*')
          .eq('id', round.caption_card_id)
          .maybeSingle()

        if (!captionError && captionData) {
          setCaption(captionData.text)
        } else if (captionError) {
          console.error('Error loading caption card:', captionError)
        }
      }

      // Load submissions
      await loadRoundSubmissions(round.id)

      // Check if current player has submitted
      const { data: playerSubmission } = await supabase
        .from('round_submissions')
        .select('*')
        .eq('round_id', round.id)
        .eq('session_id', sessionId)
        .maybeSingle() // Use maybeSingle() to handle case where player hasn't submitted yet

      setHasSubmitted(!!playerSubmission)

    } catch (error) {
      console.error('Error loading round data:', error)
    }
  }

  const loadRoundSubmissions = async (roundId: string) => {
    try {
      const { data: submissionsData, error } = await supabase
        .from('round_submissions')
        .select('*')
        .eq('round_id', roundId)

      if (!error && submissionsData) {
        setSubmissions(submissionsData)
      }
    } catch (error) {
      console.error('Error loading submissions:', error)
    }
  }

  const submitGif = async (gifCardId: string) => {
    if (hasSubmitted || isJudge) return false

    try {
      const success = await GameService.submitGif(gameId, sessionId, gifCardId)
      if (success) {
        setHasSubmitted(true)
        // Remove the submitted GIF from player's hand
        setPlayerHand(prev => prev.filter(gif => gif.id !== gifCardId))
      }
      return success
    } catch (error) {
      console.error('Error submitting GIF:', error)
      return false
    }
  }

  const checkSubmissionsComplete = async (roundId: string, gameId: string) => {
    try {
      // Get current submissions count
      const { data: submissionsData } = await supabase
        .from('round_submissions')
        .select('*')
        .eq('round_id', roundId)

      // Get non-judge players count
      const nonJudgePlayers = players.filter(p => p.session_id !== currentRound?.judge_session_id)
      
      // If all non-judge players have submitted, transition to judging
      if (submissionsData && submissionsData.length === nonJudgePlayers.length && currentRound?.status === 'submissions_open') {
        await supabase
          .from('rounds')
          .update({ status: 'judging' })
          .eq('id', roundId)
      }
    } catch (error) {
      console.error('Error checking submissions complete:', error)
    }
  }

  return {
    game,
    players,
    currentRound,
    caption,
    playerHand,
    submissions,
    hasSubmitted,
    isJudge,
    currentPlayer,
    loading,
    submitGif,
    loadGameState,
    checkSubmissionsComplete
  }
}