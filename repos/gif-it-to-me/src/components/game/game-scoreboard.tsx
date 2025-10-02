'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, Crown, Users } from 'lucide-react'
import type { GamePlayer } from '@/lib/types'

interface GameScoreboardProps {
  players: GamePlayer[]
  maxScore: number
}

export function GameScoreboard({ players, maxScore }: GameScoreboardProps) {
  // Sort players by score (descending)
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score)
  const leader = sortedPlayers[0]

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center">
          <Trophy className="w-5 h-5 mr-2" />
          Scoreboard
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {sortedPlayers.map((player, index) => (
          <div
            key={player.id}
            className={`flex items-center justify-between p-2 rounded-lg ${
              index === 0 && player.score > 0
                ? 'bg-yellow-50 border border-yellow-200'
                : 'bg-gray-50'
            }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                index === 0 && player.score > 0
                  ? 'bg-yellow-400 text-yellow-800'
                  : 'bg-gray-300 text-gray-600'
              }`}>
                {index + 1}
              </div>
              
              <div className="flex items-center space-x-2">
                <span className={`font-medium ${
                  !player.is_connected ? 'text-gray-400' : ''
                }`}>
                  {player.username}
                </span>
                
                {index === 0 && player.score > 0 && (
                  <Crown className="w-4 h-4 text-yellow-500" />
                )}
                
                {!player.is_connected && (
                  <div className="w-2 h-2 bg-red-400 rounded-full" title="Disconnected" />
                )}
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="font-bold text-lg">
                {player.score}
              </span>
              <span className="text-gray-500 text-sm">
                /{maxScore}
              </span>
            </div>
          </div>
        ))}
        
        {/* Game Progress */}
        <div className="mt-4 pt-3 border-t border-gray-200">
          <div className="text-center text-sm text-gray-600">
            <span className="font-medium">First to {maxScore} wins!</span>
            {leader && leader.score > 0 && (
              <div className="mt-1">
                <span className="text-yellow-600 font-medium">
                  {leader.username} leads with {leader.score} point{leader.score !== 1 ? 's' : ''}
                </span>
              </div>
            )}
          </div>
        </div>
        
        {/* Player count */}
        <div className="flex items-center justify-center text-xs text-gray-500">
          <Users className="w-3 h-3 mr-1" />
          {players.filter(p => p.is_connected).length} player{players.filter(p => p.is_connected).length !== 1 ? 's' : ''} online
        </div>
      </CardContent>
    </Card>
  )
}