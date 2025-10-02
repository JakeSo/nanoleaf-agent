'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useSession } from '@/hooks/use-session'
import { GameService } from '@/lib/game-service'
import { Loader2, Users, Gamepad2 } from 'lucide-react'

export default function CreateGamePage() {
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hostName, setHostName] = useState('')
  const { sessionId } = useSession()
  const router = useRouter()

  useEffect(() => {
    const savedHostName = localStorage.getItem('host_name')
    if (savedHostName) {
      setHostName(savedHostName)
    }
  }, [])

  const handleCreateGame = async () => {
    if (!sessionId) {
      setError('Session not ready. Please refresh the page.')
      return
    }

    if (!hostName.trim()) {
      setError('Please enter your name.')
      return
    }

    setIsCreating(true)
    setError(null)

    try {
      const result = await GameService.createGame(sessionId, hostName.trim())
      
      if (result) {
        // Store host name in localStorage for future use
        localStorage.setItem('host_name', hostName.trim())
        // Redirect to game lobby
        router.push(`/game/${result.roomCode}`)
      } else {
        setError('Failed to create game. Please try again.')
      }
    } catch (err) {
      setError('An error occurred while creating the game.')
      console.error('Create game error:', err)
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <main className="min-h-screen bg-muted bg-pop-bubbles flex items-center justify-center p-4">
      <Card className="w-full max-w-md border-2 border-primary retro-shadow card-pop">
        <CardHeader className="text-center">
          <div className="mx-auto w-16 h-16 bg-accent/5 border-2 border-accent flex items-center justify-center mb-4">
            <Gamepad2 className="w-8 h-8 text-accent" />
          </div>
          <CardTitle className="text-3xl font-bold tracking-tight text-primary">Create New Game</CardTitle>
          <CardDescription className="text-lg mt-2 text-muted-foreground">
            Start a new GIF meme game and invite your friends to join!
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-8">
          <div className="bg-secondary/10 p-4 border-2 border-secondary rounded-lg">
            <h3 className="font-semibold text-secondary mb-2 flex items-center">
              <Users className="w-4 h-4 mr-2" />
              Game Info
            </h3>
            <ul className="text-sm text-secondary-foreground space-y-1">
              <li>• 3-8 players</li>
              <li>• 15-30 minutes</li>
              <li>• Ages 17+ (adult humor)</li>
              <li>• You'll be the host</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-primary">How it works:</h3>
            <ol className="text-sm text-muted-foreground space-y-2">
              <li className="flex">
                <span className="bg-primary text-primary-foreground w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">1</span>
                You'll get a room code to share with friends
              </li>
              <li className="flex">
                <span className="bg-primary text-primary-foreground w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">2</span>
                Players join and you start the game
              </li>
              <li className="flex">
                <span className="bg-primary text-primary-foreground w-5 h-5 flex items-center justify-center text-xs mr-3 mt-0.5">3</span>
                Match GIFs to captions for maximum laughs!
              </li>
            </ol>
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-gray-800">Your Name</h3>
            <input
              type="text"
              placeholder="Enter your name"
              value={hostName}
              onChange={(e) => setHostName(e.target.value)}
              className="w-full p-3 border rounded-lg text-lg"
              maxLength={20}
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          )}

          <Button
            onClick={handleCreateGame}
            disabled={isCreating || !sessionId}
            className="w-full bg-accent hover:bg-accent/90 text-accent-foreground retro-shadow-sm transition-all"
            size="lg"
          >
            {isCreating ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Creating Game...
              </>
            ) : (
              'Create Game'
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