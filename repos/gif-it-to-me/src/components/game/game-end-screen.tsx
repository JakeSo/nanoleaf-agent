'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Trophy, Crown, Users, RotateCcw } from 'lucide-react'
import { GameService } from '@/lib/game-service'
import type { Game, GamePlayer } from '@/lib/types'

interface GameEndScreenProps {
  game: Game
  currentPlayer: GamePlayer
  onPlayAgain?: () => void
  onBackToHome: () => void
}

export function GameEndScreen({ game, currentPlayer, onPlayAgain, onBackToHome }: GameEndScreenProps) {
  const [players, setPlayers] = useState<GamePlayer[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFinalResults()
  }, [game.id])

  const loadFinalResults = async () => {
    try {
      const playersData = await GameService.getGamePlayers(game.id)
      setPlayers(playersData.sort((a, b) => b.score - a.score))
    } catch (error) {
      console.error('Error loading final results:', error)
    } finally {
      setLoading(false)
    }
  }

  const winner = players[0]
  const isWinner = winner?.session_id === currentPlayer.session_id

  if (loading) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <Card className="w-full max-w-md text-center border-2 border-primary">
          <CardContent className="pt-6">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent mx-auto mb-4" />
            <p className="text-muted-foreground">Loading final results...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-muted bg-pop-stripes p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Winner Announcement */}
        <Card className="text-center card-pop card-pop-accent retro-shadow-lg">
          <CardHeader>
            <div className="mx-auto w-20 h-20 bg-accent flex items-center justify-center mb-4 retro-border pop-hover">
              <Trophy className="w-10 h-10 text-accent-foreground" />
            </div>
            <CardTitle className="text-3xl text-accent pop-hover">
              {isWinner ? '🎉 You Won! 🎉' : `🎉 ${winner?.username} Wins! 🎉`}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xl text-accent mb-2">
              Final Score: <span className="font-bold">{winner?.score}/{game.max_score}</span>
            </p>
            <p className="text-accent/80">
              {isWinner 
                ? "Congratulations! You're the meme master!" 
                : `Congratulations to ${winner?.username} for their hilarious GIF choices!`
              }
            </p>
          </CardContent>
        </Card>

        {/* Final Scoreboard */}
        <Card>
          <CardHeader>
            <CardTitle className="text-xl flex items-center justify-center text-primary">
              <Users className="w-6 h-6 mr-2" />
              Final Standings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {players.map((player, index) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-4 border-2 ${
                    index === 0
                      ? 'bg-accent/5 border-accent'
                      : index === 1
                      ? 'bg-secondary/5 border-secondary'
                      : index === 2
                      ? 'bg-primary/5 border-primary'
                      : 'bg-muted border-muted'
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold ${
                      index === 0
                        ? 'bg-yellow-400 text-yellow-800'
                        : index === 1
                        ? 'bg-gray-400 text-gray-800'
                        : index === 2
                        ? 'bg-orange-400 text-orange-800'
                        : 'bg-gray-300 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <span className={`text-lg font-semibold ${
                        player.session_id === currentPlayer.session_id ? 'text-blue-600' : ''
                      }`}>
                        {player.username}
                        {player.session_id === currentPlayer.session_id && ' (You)'}
                      </span>
                      
                      {index === 0 && (
                        <Crown className="w-5 h-5 text-yellow-600" />
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-bold">
                      {player.score}
                    </div>
                    <div className="text-sm text-gray-500">
                      point{player.score !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Game Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Game Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">{game.current_round_number - 1}</div>
              <div className="text-sm text-gray-600">Rounds Played</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">{players.length}</div>
              <div className="text-sm text-gray-600">Players</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">{winner?.score || 0}</div>
              <div className="text-sm text-gray-600">Winning Score</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">
                {Math.round((Date.now() - new Date(game.created_at).getTime()) / 60000)}
              </div>
              <div className="text-sm text-gray-600">Minutes Played</div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {onPlayAgain && (
            <Button
              onClick={onPlayAgain}
              className="bg-green-500 hover:bg-green-600 text-white"
              size="lg"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Play Again
            </Button>
          )}
          
          <Button
            onClick={onBackToHome}
            variant="outline"
            size="lg"
            className="border-2"
          >
            Back to Home
          </Button>
        </div>

        <div className="text-center text-white/80 text-sm">
          Thanks for playing! Share the room code with friends to start another game.
        </div>
      </div>
    </div>
  )
}