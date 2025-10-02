'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Crown, Loader2, Users } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { GameService } from '@/lib/game-service'
import type { RoundSubmission, GifCard, GamePlayer } from '@/lib/types'

interface SubmissionWithDetails extends RoundSubmission {
  gif_card: GifCard
  player: GamePlayer
}

interface SubmissionsListProps {
  submissions: RoundSubmission[]
  roundId: string
  isJudge: boolean
  roundStatus: string
  gameId: string
  judgeSessionId: string
  winnerSessionId?: string
}

export function SubmissionsList({
  submissions,
  roundId,
  isJudge,
  roundStatus,
  gameId,
  judgeSessionId,
  winnerSessionId
}: SubmissionsListProps) {
  const [submissionsWithDetails, setSubmissionsWithDetails] = useState<SubmissionWithDetails[]>([])
  const [loading, setLoading] = useState(true)
  const [judging, setJudging] = useState(false)
  const [flipped, setFlipped] = useState(false)

  useEffect(() => {
    loadSubmissionDetails()
  }, [submissions])

  // Trigger flip animation when round status changes to judging
  useEffect(() => {
    if (roundStatus === 'judging' && !flipped) {
      // Small delay before flipping to let all cards render
      setTimeout(() => setFlipped(true), 300)
    } else if (roundStatus === 'submissions_open') {
      setFlipped(false)
    }
  }, [roundStatus, flipped])

  const loadSubmissionDetails = async () => {
    try {
      setLoading(true)
      
      const detailedSubmissions = await Promise.all(
        submissions.map(async (submission) => {
          // Get GIF details
          const { data: gifData } = await supabase
            .from('gif_cards')
            .select('*')
            .eq('id', submission.gif_card_id)
            .single()

          // Get player details
          const { data: playerData } = await supabase
            .from('game_players')
            .select('*')
            .eq('session_id', submission.session_id)
            .eq('game_id', gameId)
            .single()

          return {
            ...submission,
            gif_card: gifData,
            player: playerData
          } as SubmissionWithDetails
        })
      )

      setSubmissionsWithDetails(detailedSubmissions.filter(s => s.gif_card && s.player))
    } catch (error) {
      console.error('Error loading submission details:', error)
    } finally {
      setLoading(false)
    }
  }

  const selectWinner = async (winnerSessionId: string) => {
    if (!isJudge || judging) return

    setJudging(true)
    try {
      // Update round with winner
      const { error: roundError } = await supabase
        .from('rounds')
        .update({ 
          winner_session_id: winnerSessionId,
          status: 'complete'
        })
        .eq('id', roundId)

      if (roundError) throw roundError

      // Award point to winner
      const { error: scoreError } = await supabase.rpc('increment_player_score', {
        p_game_id: gameId,
        p_session_id: winnerSessionId
      })

      if (scoreError) throw scoreError

      // Check if game is won, otherwise start next round
      setTimeout(() => {
        GameService.checkGameWinnerAndProgress(gameId)
      }, 3000) // Wait 3 seconds to show winner, then progress
      
    } catch (error) {
      console.error('Error selecting winner:', error)
    } finally {
      setJudging(false)
    }
  }

  if (loading) {
    return (
      <Card className="border-2 border-primary">
        <CardContent className="pt-6 text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-primary font-medium">Loading submissions...</p>
        </CardContent>
      </Card>
    )
  }

  if (submissionsWithDetails.length === 0) {
    return (
      <Card className="bg-muted border-2 border-primary">
        <CardContent className="pt-6 text-center">
          <Users className="w-12 h-12 text-primary mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-primary mb-2">No Submissions Yet</h3>
          <p className="text-muted-foreground">
            Waiting for players to submit their GIFs...
          </p>
        </CardContent>
      </Card>
    )
  }

  const shouldShowCard = roundStatus === 'judging' || roundStatus === 'complete'

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {submissionsWithDetails.map((submission, index) => (
          <div
            key={submission.id}
            className="card-flip-container"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <Card
              className={`card-flip ${flipped ? 'flipped' : ''} transition-all border-2 ${
                roundStatus === 'complete' && submission.session_id === winnerSessionId
                  ? 'border-accent bg-accent/5'
                  : 'border-primary'
              }`}
            >
              <CardContent className={`p-0 ${flipped ? "rotate-y-180" : ""}`}>
                {/* Front of card (hidden state) */}
                {!shouldShowCard && (
                  <div className="card-face">
                    <div className="card-hidden h-64 rounded-lg flex items-center justify-center">
                      <div className="text-center text-white">
                        <div className="text-6xl mb-2">?</div>
                        <div className="text-sm font-semibold">Hidden</div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Back of card (revealed state) */}
                {shouldShowCard && (
                  <div className="card-face">
                    <div className="relative">
                      <Image
                        src={submission.gif_card.giphy_url}
                        alt={submission.gif_card.title || 'Submitted GIF'}
                        className="w-full h-40 object-cover rounded-t-lg"
                        width={400}
                        height={160}
                        style={{ width: '100%', height: '160px', objectFit: 'cover', borderTopLeftRadius: '0.5rem', borderTopRightRadius: '0.5rem' }}
                        loading="lazy"
                        unoptimized
                        priority={false}
                      />


                      {/* Winner crown */}
                      {roundStatus === 'complete' && submission.session_id === winnerSessionId && (
                        <div className="absolute top-2 right-2 bg-accent rounded-full p-2">
                          <Crown className="w-4 h-4 text-accent-foreground" />
                        </div>
                      )}
                    </div>

                    <div className="p-3 space-y-3">
                      <div>
                        <p className="font-medium text-sm">{submission.player.username}</p>
                        <p className="text-xs text-gray-500 truncate">
                          {submission.gif_card.title || 'Untitled GIF'}
                        </p>
                      </div>

                      {/* Judge Controls */}
                      {isJudge && roundStatus === 'judging' && (
                        <Button
                          onClick={() => selectWinner(submission.session_id)}
                          disabled={judging}
                          className="w-full bg-accent hover:bg-accent/90"
                          size="sm"
                        >
                          {judging ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Selecting...
                            </>
                          ) : (
                            <>
                              <Crown className="w-4 h-4 mr-2" />
                              Pick Winner
                            </>
                          )}
                        </Button>
                      )}

                      {/* Winner indicator */}
                      {roundStatus === 'complete' && submission.session_id === winnerSessionId && (
                        <div className="text-center">
                          <div className="inline-flex items-center text-accent-foreground bg-accent px-3 py-1 text-sm font-medium">
                            <Crown className="w-4 h-4 mr-1" />
                            Winner!
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      {/* Judge Instructions */}
      {isJudge && roundStatus === 'judging' && (
        <Card className="bg-secondary/5 border-2 border-secondary">
          <CardContent className="pt-6 text-center">
            <h3 className="font-semibold text-secondary-foreground mb-2">Choose the Winner!</h3>
            <p className="text-secondary-foreground/80 text-sm">
              Click &quot;Pick Winner&quot; on the GIF that best matches the caption.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}