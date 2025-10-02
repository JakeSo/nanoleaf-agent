'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { GameService, RealtimeService } from '@/lib/game-service'
import { useSession } from '@/hooks/use-session'
import type { Game, GamePlayer } from '@/lib/types'
import { 
  Users, 
  Crown, 
  Copy, 
  Check, 
  Wifi, 
  WifiOff, 
  Play,
  UserPlus 
} from 'lucide-react'

interface LobbyProps {
  game: Game
  currentPlayer: GamePlayer
  onGameStart: () => void
}

export function Lobby({ game, currentPlayer, onGameStart }: LobbyProps) {
  const [players, setPlayers] = useState<GamePlayer[]>([])
  const [copied, setCopied] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)
  const { sessionId } = useSession()

  const isHost = currentPlayer.session_id === game.host_session_id
  const canStart = players.length >= 3 && isHost && game.status === 'waiting'

  useEffect(() => {
    // Load initial players
    GameService.getGamePlayers(game.id).then(setPlayers)

    // Set up real-time subscriptions
    const cleanup = RealtimeService.subscribeToGame(game.id, {
      onPlayersUpdate: setPlayers,
      onGameUpdate: (updatedGame) => {
        if (updatedGame.status === 'in_progress') {
          onGameStart()
        }
      }
    })

    // Update activity periodically
    const activityInterval = setInterval(() => {
      if (sessionId) {
        GameService.updatePlayerActivity(game.id, sessionId)
      }
    }, 30000) // Every 30 seconds

    return () => {
      cleanup()
      clearInterval(activityInterval)
    }
  }, [game.id, sessionId, onGameStart])

  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(game.room_code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      // Fallback for browsers that don't support clipboard API
      console.error('Failed to copy room code:', err)
    }
  }

  const handleStartGame = async () => {
    if (!canStart || !sessionId) return

    setIsStarting(true)
    setStartError(null) // Clear previous errors

    try {
      const success = await GameService.startGame(game.id, sessionId)
      if (success) {
        onGameStart()
      } else {
        setStartError('Failed to start game. Please try again.')
        setIsStarting(false)
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error occurred'
      setStartError(`Error starting game: ${message}`)
      console.error('Failed to start game:', error)
      setIsStarting(false)
    }
  }

  return (
    <div className="min-h-screen bg-muted bg-pop-zigzag p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Room Code Card */}
        <Card className="text-center card-pop-secondary retro-shadow bg-white">
          <CardHeader>
            <CardTitle className="text-2xl text-primary pop-hover">Game Lobby</CardTitle>
            <CardDescription className="text-muted-foreground">
              Share this room code with your friends to join
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg p-6 mb-4 border-2 border-primary/20">
              <div className="text-3xl font-mono font-bold tracking-wider text-primary mb-2">
                {game.room_code}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={copyRoomCode}
                className="border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 mr-2" />
                    Copy Code
                  </>
                )}
              </Button>
            </div>
            
            {isHost && (
              <div className="bg-accent/10 border-2 border-accent rounded-lg p-3 mb-4">
                <p className="text-accent-foreground text-sm font-medium">
                  You are the host. You can start the game when you have at least 3 players.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Players Card */}
        <Card className="card-pop retro-shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center text-primary">
              <Users className="w-5 h-5 mr-2" />
              Players ({players.length}/8)
            </CardTitle>
            <CardDescription>
              Waiting for more players to join...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3">
              {players.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center justify-between p-3 bg-gradient-to-r from-primary/5 to-secondary/5 rounded-lg border-2 border-primary/20 hover:border-primary/40 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${
                      player.is_connected ? 'bg-secondary' : 'bg-muted-foreground/40'
                    }`} />
                    <span className="font-medium">{player.username}</span>
                    {player.session_id === game.host_session_id && (
                      <Crown className="w-4 h-4 text-accent" />
                    )}
                    {player.session_id === currentPlayer.session_id && (
                      <span className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded font-semibold">
                        You
                      </span>
                    )}
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    {player.is_connected ? (
                      <Wifi className="w-4 h-4" />
                    ) : (
                      <WifiOff className="w-4 h-4" />
                    )}
                  </div>
                </div>
              ))}
              
              {/* Empty slots */}
              {Array.from({ length: Math.max(0, 3 - players.length) }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="flex items-center p-3 bg-muted/50 rounded-lg border-2 border-dashed border-primary/30"
                >
                  <div className="flex items-center space-x-3 text-muted-foreground">
                    <UserPlus className="w-4 h-4" />
                    <span>Waiting for player...</span>
                  </div>
                </div>
              ))}
            </div>

            {players.length < 3 && (
              <div className="mt-4 bg-secondary/10 border-2 border-secondary rounded-lg p-3">
                <p className="text-secondary-foreground text-sm font-medium">
                  You need at least 3 players to start the game. Share the room code above!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Game Controls */}
        {isHost && (
          <Card className="card-pop-accent retro-shadow">
            <CardContent className="pt-6 space-y-4">
              {startError && (
                <div className="bg-destructive/10 border-2 border-destructive rounded-lg p-3 text-destructive text-sm font-medium">
                  {startError}
                </div>
              )}
              <Button
                onClick={handleStartGame}
                disabled={!canStart || isStarting}
                className="w-full bg-accent hover:bg-accent/90 text-accent-foreground retro-shadow-sm transition-all pop-hover"
                size="lg"
              >
                {isStarting ? (
                  'Starting Game...'
                ) : canStart ? (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Start Game
                  </>
                ) : (
                  `Need ${Math.max(0, 3 - players.length)} more player${Math.max(0, 3 - players.length) !== 1 ? 's' : ''}`
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Game Rules */}
        <Card className="card-pop retro-shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">How to Play</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-gray-600">
            <p>• Each player gets 7 GIF cards</p>
            <p>• The judge reads a caption prompt</p>
            <p>• Everyone else submits their funniest GIF</p>
            <p>• Judge picks the winner who gets a point</p>
            <p>• First to 7 points wins!</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}