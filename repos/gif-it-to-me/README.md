<<<<<<< HEAD
# gif-it-to-me
=======
# 🎮 GIF Meme Game

A hilarious multiplayer party game where players match GIFs to caption prompts, built with Next.js and Supabase. Think "Cards Against Humanity" meets "What Do You Meme" but with GIFs!

![Game Preview](https://via.placeholder.com/800x400/6366f1/ffffff?text=GIF+Meme+Game)

## 🚀 Features

### ✅ Currently Implemented
- **🎯 Real-time Multiplayer** - Up to 8 players, live updates
- **📱 Jackbox-style Joining** - Simple room codes, no accounts needed  
- **🔄 Auto-reconnection** - Players can rejoin if disconnected
- **👑 Host Controls** - Game creation and start controls
- **📊 Live Lobby** - Real-time player list with connection status
- **🎨 Modern UI** - Responsive design with Tailwind CSS

### 🚧 In Development
- **🎮 Core Gameplay** - GIF submission and judging interface
- **🏆 Scoring System** - Points tracking and win conditions
- **🃏 Hand Management** - Display player's GIF cards
- **⚖️ Judge Interface** - Review submissions and pick winners

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Supabase (Database + Real-time)
- **Authentication**: Session-based (no accounts required)
- **Deployment**: Vercel-ready
- **UI Components**: Custom components with Radix primitives

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- Supabase account (free tier works)

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd gif-meme-game
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env.local` file:
```env
NEXT_PUBLIC_SUPABASE_URL=https://ykynkidzxlzsxdqkbjqg.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlreW5raWR6eGx6c3hkcWtianFnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkwNzgwNTEsImV4cCI6MjA3NDY1NDA1MX0.lU7QAmC5XTjqOKpygRS2fnhBbF5xou1KeHHS77Mxl54

# Optional: For future Giphy API integration
GIPHY_API_KEY=your_giphy_api_key_here
```

### 4. Database Setup
The database is already configured with:
- ✅ All tables created
- ✅ Sample data populated (50+ GIFs, 30+ captions)
- ✅ Helper functions installed
- ✅ Real-time subscriptions enabled

### 5. Run the Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to start playing!

## 🎮 How to Play

### Game Setup
1. **Host creates a game** → Gets a 6-character room code
2. **Players join** → Enter room code + username (no accounts needed)
3. **Host starts game** → When 3-8 players are ready

### Gameplay (Coming Soon)
1. **Judge draws caption** → Reads prompt to all players
2. **Players submit GIFs** → Choose funniest GIF from their hand
3. **Judge picks winner** → Selects best GIF-caption combo
4. **Scoring & rotation** → Winner gets point, new judge chosen
5. **Game ends** → First to 7 points wins!

## 🧪 Testing the Game

### Single-Device Testing
```bash
# Terminal 1: Start the server
npm run dev

# Open multiple browser windows:
# 1. http://localhost:3000 (Host)
# 2. http://localhost:3000 (Player 1 - incognito)
# 3. http://localhost:3000 (Player 2 - different browser)
```

### Multi-Device Testing
1. **Find your local IP**: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. **Share the URL**: `http://[YOUR_IP]:3000`
3. **Test on phones/tablets** for the full party game experience

## 📁 Project Structure

```
gif-meme-game/
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── page.tsx            # Landing page
│   │   ├── create/page.tsx     # Create game
│   │   ├── join/page.tsx       # Join game  
│   │   └── game/[roomCode]/    # Game room
│   ├── components/
│   │   ├── ui/                 # Reusable UI components
│   │   ├── game/               # Game-specific components
│   │   │   └── lobby.tsx       # Multiplayer lobby
│   │   └── layout/             # Layout components
│   ├── lib/
│   │   ├── supabase.ts         # Database client
│   │   ├── game-service.ts     # Game logic & API calls
│   │   ├── types.ts            # TypeScript definitions
│   │   └── utils.ts            # Helper functions
│   └── hooks/
│       ├── use-session.ts      # Session management
│       └── use-game-state.ts   # Game state hooks
├── supabase/
│   └── migrations/             # Database schema
└── public/
```

## 🗄 Database Schema

### Core Tables
- **`games`** - Game instances with room codes and status
- **`game_players`** - Anonymous players with session IDs
- **`gif_cards`** - Curated GIF collection (50+ included)
- **`caption_cards`** - Prompt cards (30+ included)
- **`rounds`** - Individual game rounds
- **`round_submissions`** - Player GIF submissions
- **`player_hands`** - Each player's current GIF cards

### Key Features
- **Room code generation** - 6-character codes (letters + numbers)
- **Session management** - Browser-based, no accounts
- **Real-time subscriptions** - Live updates via Supabase
- **Reconnection handling** - Players can rejoin games
- **Cleanup functions** - Auto-remove abandoned games

## 🔧 Development

### Adding New Features

**Game Components**
```typescript
// Example: Add to src/components/game/
import { GameService } from '@/lib/game-service'
import { useGameState } from '@/hooks/use-game-state'
```

**Database Changes**
```sql
-- Add migrations to Supabase dashboard
-- Or use the Supabase CLI for local development
```

**Real-time Updates**
```typescript
// Subscribe to game events
RealtimeService.subscribeToGame(gameId, {
  onGameUpdate: (game) => setGame(game),
  onPlayersUpdate: (players) => setPlayers(players)
})
```

### Testing Utilities

**Database Queries**
```sql
-- Check current games
SELECT * FROM games WHERE status = 'waiting';

-- View player counts
SELECT game_id, COUNT(*) as player_count 
FROM game_players 
WHERE is_connected = true 
GROUP BY game_id;

-- Generate test room codes
SELECT generate_room_code();
```

**Browser Console**
```javascript
// Clear session and start fresh
localStorage.clear()

// Check current session
localStorage.getItem('sessionId')
```

## 🚢 Deployment

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard
```

### Other Platforms
- **Netlify**: Works with build command `npm run build`
- **Railway**: Supports Next.js out of the box
- **DigitalOcean**: Use App Platform

## 🎯 Roadmap

### Phase 1: Core Gameplay ⏳
- [ ] Hand display component
- [ ] GIF submission interface  
- [ ] Judge selection interface
- [ ] Scoring system
- [ ] Game end conditions

### Phase 2: Enhanced Experience 🔮
- [ ] Sound effects and animations
- [ ] Mobile optimization
- [ ] Custom GIF packs/themes
- [ ] Spectator mode
- [ ] Game replay system

### Phase 3: Advanced Features 🚀
- [ ] Giphy API integration
- [ ] User-generated content
- [ ] Tournament mode
- [ ] Analytics dashboard
- [ ] Content moderation

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines
- Use TypeScript for all new code
- Follow the existing component structure
- Add proper error handling
- Test real-time features with multiple browsers
- Update this README for new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙋‍♀️ Support

- **Issues**: [GitHub Issues](https://github.com/your-username/gif-meme-game/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/gif-meme-game/discussions)
- **Email**: your-email@example.com

## 🎉 Acknowledgments

- **Inspiration**: Cards Against Humanity, What Do You Meme?, Jackbox Games
- **GIF Data**: Giphy API and community
- **UI Components**: Radix UI primitives
- **Real-time**: Supabase for awesome real-time capabilities

---

**Made with ❤️ for party game enthusiasts**

Ready to make your friends laugh? Start a game and let the GIF battles begin! 🎊
>>>>>>> 43b8cd1 (Initial commit. Integrated supabase and half-baked game mechanics)
