'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ImagePlus, Send } from 'lucide-react'
import type { GifCard } from '@/lib/types'
import Image from 'next/image'

interface PlayerHandProps {
  cards: GifCard[]
  onSubmit: (card: GifCard) => void
  isSubmitting: boolean
  canSubmit: boolean
}

export function PlayerHand({ cards, onSubmit, isSubmitting, canSubmit }: PlayerHandProps) {
  return (
    <Card className="card-pop border-2 border-primary bg-muted/50">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-primary">Your GIFs</h3>
          <span className="font-mono text-sm text-muted-foreground">
            {cards.length} card{cards.length !== 1 ? 's' : ''}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {cards.map((card) => (
            <div 
              key={card.id} 
              className="relative group"
            >
              <div className={`
                aspect-video relative overflow-hidden
                border-2 transition-all duration-200
                ${canSubmit ? 'pop-hover cursor-pointer' : ''}
                ${card.selected ? 'border-accent shadow-accent/50' : 'border-primary/50'}
              `}>
                {card.giphy_url ? (
                  <Image
                    width={300}
                    height={169}
                    unoptimized
                    src={card.giphy_url}
                    alt="GIF card"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted">
                    <ImagePlus className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
              </div>

              {canSubmit && (
                <Button
                  className={`
                    absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                    opacity-0 group-hover:opacity-100 transition-opacity
                    bg-accent text-accent-foreground font-bold
                    retro-shadow-sm
                  `}
                  onClick={() => onSubmit(card)}
                  disabled={isSubmitting}
                >
                  <Send className="w-4 h-4 mr-2" />
                  Submit
                </Button>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}