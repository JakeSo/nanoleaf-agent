import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { GifGridBackground } from '@/components/GifGridBackground'

export default function Home() {
  return (
    <main className="min-h-screen relative flex items-center justify-center p-4">
      {/* Animated GIF Grid Background */}
      <GifGridBackground />
      
      {/* Main Content */}
      <div className="relative z-10 bg-white backdrop-blur-sm border-2 border-primary rounded-lg shadow-2xl p-8 max-w-md w-full text-center">
        <h1 className="text-4xl font-bold text-primary mb-2">
          GIF Meme Game
        </h1>
        <p className="text-muted-foreground mb-8">
          The hilarious party game where captions meet GIFs!
        </p>
        
        <div className="space-y-4">
          <Link href="/create" className="block">
            <Button className="w-full bg-accent hover:border-black hover:border-2 text-accent-foreground font-bold py-3 px-6 text-lg">
              Create Game
            </Button>
          </Link>
          
          <Link href="/join" className="block">
            <Button variant="outline" className="w-full border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground font-bold py-3 px-6 text-lg">
              Join Game
            </Button>
          </Link>
        </div>
        
        <div className="mt-8 text-sm text-muted-foreground">
          <p>3-8 players • 15+ minutes • Ages 17+</p>
        </div>
      </div>
    </main>
  )
}
