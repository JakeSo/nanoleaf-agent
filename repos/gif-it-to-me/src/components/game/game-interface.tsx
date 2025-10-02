'use client'

import { useGameState } from '@/hooks/use-game-state'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CaptionDisplay } from './caption-display'
import { PlayerHand } from './player-hand'
import { SubmissionsList } from './submissions-list'
import { GameScoreboard } from './game-scoreboard'
import { Loader2, Users } from 'lucide-react'
import type { Game, GamePlayer } from '@/lib/types'

interface GameInterfaceProps {
  game: Game
  currentPlayer: GamePlayer
}

export function GameInterface({ game, currentPlayer }: GameInterfaceProps) {
  const { 
    players,
    currentRound,
    caption,
    playerHand,
    submissions,
    hasSubmitted,
    isJudge,
    loading,
    submitGif
  } = useGameState(game.id, currentPlayer.session_id)

  if (loading) {
    return (
      <div className="min-h-screen bg-muted bg-pop-dots flex items-center justify-center">
        <Card className="w-full max-w-md text-center loading-pop card-pop">
          <CardContent className="pt-6">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-primary">Loading game...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!currentRound || !caption) {
    return (
      <div className="min-h-screen bg-muted flex items-center justify-center">
        <Card className="w-full max-w-md text-center border-2 border-primary">
          <CardContent className="pt-6">
            <h2 className="text-xl font-semibold mb-2 text-primary">Starting Round...</h2>
            <p className="text-muted-foreground">Preparing the next round</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const currentJudge = players.find(p => p.session_id === currentRound.judge_session_id)
  const submissionCount = submissions.length
  const expectedSubmissions = players.filter(p => p.session_id !== currentRound.judge_session_id).length

  return (
    <div className="min-h-screen bg-muted bg-pop-waves p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header with round info and scores */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Round Info */}
          <Card className="card-pop retro-shadow-sm pop-hover">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center text-primary">
                <Users className="w-5 h-5 mr-2" />
                Round {currentRound.round_number}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm">
                <span className="font-medium">Judge:</span> {currentJudge?.username || 'Unknown'}
              </div>
              <div className="text-sm">
                <span className="font-medium">Status:</span>{' '}
                {currentRound.status === 'submissions_open' && 'Waiting for submissions'}
                {currentRound.status === 'judging' && 'Judge is deciding'}
                {currentRound.status === 'complete' && 'Round complete'}
              </div>
              {currentRound.status === 'submissions_open' && (
                <div className="text-sm">
                  <span className="font-medium">Submissions:</span> {submissionCount}/{expectedSubmissions}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Player Status */}
          <Card className="card-pop retro-shadow-sm pop-hover">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg text-secondary">Your Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="text-sm">
                <span className="font-medium">Role:</span> {isJudge ? '⚖️ Judge' : '🎮 Player'}
              </div>
              <div className="text-sm">
                <span className="font-medium">Score:</span> {currentPlayer.score}/{game.max_score}
              </div>
              {!isJudge && (
                <div className="text-sm">
                  <span className="font-medium">Submitted:</span> {hasSubmitted ? '✅ Yes' : '⏳ No'}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Scoreboard */}
          <div className="lg:col-span-1">
            <GameScoreboard players={players} maxScore={game.max_score} />
          </div>
        </div>

        {/* Caption Display */}
        <CaptionDisplay 
          caption={caption}
          isJudge={isJudge}
          roundStatus={currentRound.status}
        />

        {/* Main Game Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Player's Hand (only show to non-judges) */}
          {!isJudge && (
            <PlayerHand
              cards={playerHand || []}
              onSubmit={(card) => submitGif(card.id)}
              isSubmitting={hasSubmitted}
              canSubmit={currentRound.status === 'submissions_open' && !hasSubmitted}
            />
          )}

          {/* Submissions Area */}
          <div className={`space-y-4 ${!isJudge ? '' : 'lg:col-span-2'}`}>
            <h3 className="text-lg font-semibold text-white">
              {currentRound.status === 'submissions_open' ? 'Submissions' : 
               currentRound.status === 'judging' ? 'Pick the Winner!' : 
               'Round Results'}
            </h3>
            <SubmissionsList 
              submissions={submissions}
              roundId={currentRound.id}
              isJudge={isJudge}
              roundStatus={currentRound.status}
              gameId={game.id}
              judgeSessionId={currentPlayer.session_id}
              winnerSessionId={currentRound.winner_session_id}
            />
          </div>
        </div>

        {/* Judge Instructions */}
        {isJudge && currentRound.status === 'submissions_open' && (
          <Card className="bg-accent/10 border-2 border-accent retro-shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center">
                <h3 className="font-semibold text-accent-foreground mb-2">⚖️ You&apos;re the Judge!</h3>
                <p className="text-accent-foreground/80">
                  Wait for all players to submit their GIFs, then choose the funniest one that matches the caption.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Player Instructions */}
        {!isJudge && currentRound.status === 'submissions_open' && !hasSubmitted && (
          <Card className="bg-secondary/10 border-2 border-secondary retro-shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center">
                <h3 className="font-semibold text-secondary-foreground mb-2">🎮 Your Turn!</h3>
                <p className="text-secondary-foreground/80">
                  Choose the GIF from your hand that best matches the caption above.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Waiting for judge */}
        {!isJudge && currentRound.status === 'judging' && (
          <Card className="bg-primary/10 border-2 border-primary retro-shadow-sm">
            <CardContent className="pt-6">
              <div className="text-center">
                <h3 className="font-semibold text-primary mb-2">⏳ Judging in Progress</h3>
                <p className="text-primary/80">
                  {currentJudge?.username} is reviewing all submissions and picking the winner...
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}