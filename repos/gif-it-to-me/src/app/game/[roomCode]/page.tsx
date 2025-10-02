'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from '@/hooks/use-session'
import { GameService } from '@/lib/game-service'
import { Lobby } from '@/components/game/lobby'
import { GameInterface } from '@/components/game/game-interface'
import { GameEndScreen } from '@/components/game/game-end-screen'
import type { Game, GamePlayer } from '@/lib/types'
import { Loader2, AlertCircle, UserPlus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function GamePage() {
  const params = useParams()
  const router = useRouter()
  const { sessionId } = useSession()
  const roomCode = params.roomCode as string

  const [game, setGame] = useState<Game | null>(null)
  const [currentPlayer, setCurrentPlayer] = useState<GamePlayer | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [username, setUsername] = useState('')
  const [showUsernamePrompt, setShowUsernamePrompt] = useState(false)

  useEffect(() => {
    if (!sessionId || !roomCode) return

    initializeGame()
  }, [sessionId, roomCode])

  const initializeGame = async () => {
    if (!sessionId) return

    try {
      setLoading(true)
      setError(null)

      // First, try to get the game
      const gameData = await GameService.getGame(roomCode)
      
      if (!gameData) {
        setError('Game not found. Please check your room code.')
        return
      }

      setGame(gameData)

      try {
        // Check if player is already in this game
        const players = await GameService.getGamePlayers(gameData.id)
        const existingPlayer = players?.find(p => p.session_id === sessionId)

        if (existingPlayer) {
          // Player already exists, rejoin
          setCurrentPlayer(existingPlayer)
        } else {
          // New player, need username
          setShowUsernamePrompt(true)
        }
      } catch (err) {
        // If there's an error getting players (or no players exist yet),
        // treat as a new player needing username
        console.log('No existing players or error fetching players:', err)
        setShowUsernamePrompt(true)
      }
    } catch (err) {
      console.error('Error initializing game:', err)
      setError('Failed to load game. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleJoinWithUsername = async () => {
    if (!sessionId || !game || !username.trim()) return

    try {
      setLoading(true)
      const result = await GameService.joinGame(roomCode, sessionId, username.trim())
      
      if (result) {
        setCurrentPlayer(result.player)
        setShowUsernamePrompt(false)
      } else {
        setError('Unable to join game. It may be full or no longer available.')
      }
    } catch (err) {
      console.error('Error joining game:', err)
      const errorMessage = err instanceof Error ? err.message : 'Unable to join game'
      setError(errorMessage.includes('not found') ? 
        'Game not found or has ended.' : 
        'Failed to join game. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGameStart = () => {
    // Game started, we'll add the actual game components later
    console.log('Game started!')
    // For now, just refresh to see the updated game state
    window.location.reload()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-muted bg-pop-dots flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2 border-primary retro-shadow card-pop">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-accent/5 border-2 border-accent flex items-center justify-center mb-4">
              <Loader2 className="w-8 h-8 animate-spin text-accent" />
            </div>
            <CardTitle className="text-2xl font-bold text-primary">Loading Game</CardTitle>
            <CardDescription className="text-muted-foreground">
              Please wait while we load the game...
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-muted bg-pop-diagonal flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2 border-destructive retro-shadow card-pop">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-destructive/10 border-2 border-destructive flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-destructive" />
            </div>
            <CardTitle className="text-2xl font-bold text-destructive">Oops!</CardTitle>
            <CardDescription className="text-lg text-muted-foreground">
              {error}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => router.push('/')}
              variant="outline"
              className="w-full"
              size="lg"
            >
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (showUsernamePrompt) {
    return (
      <div className="min-h-screen bg-muted bg-pop-waves flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-2 border-primary retro-shadow card-pop">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-accent/5 border-2 border-accent flex items-center justify-center mb-4">
              <UserPlus className="w-8 h-8 text-accent" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-primary">Join Game</CardTitle>
            <CardDescription className="text-lg mt-2 text-muted-foreground">
              Choose a name to join the game
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="bg-secondary/10 p-4 border-2 border-secondary rounded-lg">
              <h3 className="font-semibold text-secondary mb-2">Room: {game?.room_code}</h3>
              <p className="text-sm text-secondary-foreground">
                You&apos;re about to join this game. Pick a fun name!
              </p>
            </div>

            <div className="space-y-3">
              <label className="font-semibold text-primary">Your Name</label>
              <Input
                type="text"
                placeholder="Enter your name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="border-2 border-primary/50 bg-muted focus:border-accent
                          placeholder:text-muted-foreground/50 text-lg"
                maxLength={20}
                onKeyUp={(e) => e.key === 'Enter' && handleJoinWithUsername()}
              />
            </div>

            <Button
              onClick={handleJoinWithUsername}
              disabled={loading || !username.trim()}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground retro-shadow-sm transition-all"
              size="lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Joining Game...
                </>
              ) : (
                'Join Game'
              )}
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push('/')}
              className="w-full"
            >
              Back to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!game || !currentPlayer) {
    return null
  }

  // Show different components based on game status
  if (game.status === 'waiting') {
    return (
      <Lobby 
        game={game} 
        currentPlayer={currentPlayer} 
        onGameStart={handleGameStart}
      />
    )
  }

  if (game.status === 'in_progress') {
    return (
      <GameInterface
        game={game}
        currentPlayer={currentPlayer}
      />
    )
  }

  if (game.status === 'finished') {
    return (
      <GameEndScreen
        game={game}
        currentPlayer={currentPlayer}
        onBackToHome={() => router.push('/')}
      />
    )
  }

  return null
}