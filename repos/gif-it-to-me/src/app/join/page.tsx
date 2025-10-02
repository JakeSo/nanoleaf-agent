'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Loader2, Users, LogIn } from 'lucide-react'
import { GameService } from '@/lib/game-service'
import { useSession } from '@/hooks/use-session'

export default function JoinGamePage() {
  const [roomCode, setRoomCode] = useState('')
  const [username, setUsername] = useState('')
  const [isJoining, setIsJoining] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { sessionId } = useSession()
  const router = useRouter()

  useEffect(() => {
    const savedUsername = localStorage.getItem('username')
    if (savedUsername) {
      setUsername(savedUsername)
    }
  }, [])

  const handleJoinGame = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!sessionId) {
      setError('Session not ready. Please refresh the page.')
      return
    }

    if (!roomCode.trim() || !username.trim()) {
      setError('Please enter both room code and username.')
      return
    }

    setIsJoining(true)
    setError(null)

    try {
      localStorage.setItem('username', username.trim())
      router.push(`/game/${roomCode.trim()}`)
    } catch (err) {
      setError('Failed to join game. Please check the room code and try again.')
      console.error('Join game error:', err)
    } finally {
      setIsJoining(false)
    }
  }

  return (
    <main className="min-h-screen bg-muted bg-pop-comic flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 border-primary retro-shadow card-pop">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-accent/5 border-2 border-accent flex items-center justify-center mb-4">
            <LogIn className="w-8 h-8 text-accent" />
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-primary">Join Game</CardTitle>
          <CardDescription className="text-lg mt-2 text-muted-foreground">
            Enter a room code to join your friends!
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="bg-secondary/10 p-4 border-2 border-secondary rounded-lg">
            <h3 className="font-semibold text-secondary mb-2 flex items-center">
              <Users className="w-4 h-4 mr-2" />
              Quick Info
            </h3>
            <ul className="text-sm text-secondary-foreground space-y-1">
              <li>• Get room code from host</li>
              <li>• 3-8 players per game</li>
              <li>• Match GIFs to captions</li>
              <li>• First to 7 points wins!</li>
            </ul>
          </div>

          <div className="space-y-3">
            <label className="font-semibold text-primary">Room Code</label>
            <Input
              type="text"
              placeholder="Enter 6-character code"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              className="font-mono border-2 border-primary/50 bg-muted focus:border-accent
                        placeholder:text-muted-foreground/50 text-lg uppercase tracking-wider"
              maxLength={6}
            />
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
            />
          </div>

          {error && (
            <div className="bg-destructive/10 border-2 border-destructive rounded-lg p-3">
              <p className="text-destructive text-sm font-medium">{error}</p>
            </div>
          )}

          <Button
            onClick={handleJoinGame}
            disabled={isJoining || !sessionId || !roomCode.trim() || !username.trim()}
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground retro-shadow-sm transition-all"
            size="lg"
          >
            {isJoining ? (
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
    </main>
  )
}