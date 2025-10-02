'use client'

import { Card, CardContent } from '@/components/ui/card'
import { MessageSquare } from 'lucide-react'

interface CaptionDisplayProps {
  caption: string | null
  isJudge?: boolean
  roundStatus?: string
}

export function CaptionDisplay({ caption, isJudge = false, roundStatus }: CaptionDisplayProps) {
  return (
    <Card className={`
      card-pop border-2
      ${isJudge ? 'border-accent bg-accent/10' : 'border-primary bg-muted/50'}`}
    >
      <CardContent className="p-6">
        {caption ? (
          <p className={`
            text-2xl font-bold text-center
            ${isJudge ? 'text-accent' : 'text-primary'}`}
          >
            {caption}
          </p>
        ) : (
          <div className="flex flex-col items-center justify-center text-muted-foreground space-y-2">
            <MessageSquare className="w-8 h-8" />
            <p className="text-sm font-medium">
              {isJudge ? 'Waiting for caption...' : 'Judge is picking a caption...'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}