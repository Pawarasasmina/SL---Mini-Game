# 🎮 Mini Game Hub - Neon Gaming Experience

A modern, fully-responsive web application featuring 5 classic mini-games with a stunning neon-themed UI. Built with React, Vite, Tailwind CSS, and Framer Motion.

![Mini Game Hub](https://img.shields.io/badge/React-18.2-blue) ![Vite](https://img.shields.io/badge/Vite-5.0-purple) ![Tailwind](https://img.shields.io/badge/Tailwind-3.4-cyan)

## 🎯 Features

### Games Included
1. **🐍 Snake Game** - Classic snake with food collection and collision detection
2. **🐦 Flappy Bird Clone** - Navigate through pipes with gravity and jump mechanics
3. **⚡ Reflex Speed Test** - Test your reaction time with millisecond precision
4. **🧠 Memory Match** - Flip cards to find matching pairs with multiple difficulty levels
5. **🎯 2048 Game** - Slide and merge tiles to reach 2048

### Key Features
- 🎨 **Modern Neon Theme** - Vibrant gradients, glow effects, and animated backgrounds
- 📱 **Fully Responsive** - Works seamlessly on desktop, tablet, and mobile
- 🏆 **High Score Tracking** - Automatic localStorage persistence
- 🔊 **Sound Effects** - Retro game sounds (toggle on/off)
- 🌙 **Dark/Light Mode** - Theme switching capability
- ⌨️ **Keyboard Support** - Full keyboard controls for all games
- 👆 **Touch Controls** - Mobile-friendly touch and swipe support
- ✨ **Smooth Animations** - Powered by Framer Motion
- 🎮 **Global State Management** - Using Zustand for efficient state handling

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Navigate to the project directory:**
   ```powershell
   cd "d:\001.content\mini game"
   ```

2. **Install dependencies:**
   ```powershell
   npm install
   ```

3. **Start the development server:**
   ```powershell
   npm run dev
   ```

4. **Open your browser:**
   Navigate to `http://localhost:3000`

### Build for Production

```powershell
npm run build
```

The production-ready files will be in the `dist` folder.

### Preview Production Build

```powershell
npm run preview
```

## 📁 Project Structure

```
mini game/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Header.jsx       # App header with controls
│   │   ├── GameCard.jsx     # Game selection cards
│   │   ├── Layout.jsx       # Main layout wrapper
│   │   └── SettingsModal.jsx # Settings popup
│   ├── pages/               # Page components
│   │   ├── Home.jsx         # Homepage with game grid
│   │   └── GamePage.jsx     # Individual game wrapper
│   ├── games/               # Game implementations
│   │   ├── Snake/
│   │   │   └── SnakeGame.jsx
│   │   ├── FlappyBird/
│   │   │   └── FlappyBirdGame.jsx
│   │   ├── ReflexTest/
│   │   │   └── ReflexTest.jsx
│   │   ├── MemoryMatch/
│   │   │   └── MemoryMatch.jsx
│   │   └── Game2048/
│   │       └── Game2048.jsx
│   ├── store/               # Global state management
│   │   └── useStore.js      # Zustand store
│   ├── utils/               # Utility functions
│   │   ├── storage.js       # localStorage helpers
│   │   └── sounds.js        # Web Audio API sounds
│   ├── App.jsx              # Main app component
│   ├── main.jsx             # App entry point
│   └── index.css            # Global styles
├── index.html               # HTML template
├── package.json             # Dependencies
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind configuration
├── postcss.config.js       # PostCSS configuration
└── README.md               # This file
```

## 🎮 Game Controls

### Snake Game
- **Arrow Keys** or **WASD** - Control snake direction
- **Mobile** - Use on-screen directional buttons

### Flappy Bird
- **Space** or **Click** - Flap wings
- **Mobile** - Tap screen to flap

### Reflex Test
- **Click** - When the box turns green
- **Mobile** - Tap when green

### Memory Match
- **Click** - Flip cards
- **Mobile** - Tap to flip

### 2048 Game
- **Arrow Keys** or **WASD** - Slide tiles
- **Mobile** - Swipe in any direction or use on-screen buttons

## 🎨 Design Features

### Neon Gaming Theme
- Custom neon colors (pink, blue, green, purple, orange)
- Glow effects and shadows
- Animated grid background
- Floating particles
- Glassmorphism effects

### Typography
- **Orbitron** - Modern, futuristic font for UI
- **Press Start 2P** - Retro pixel font for headers

### Animations
- Page transitions
- Card hover effects
- Tile movements
- Score updates
- Victory celebrations

## 🛠️ Technologies Used

- **React 18.2** - UI framework
- **Vite 5.0** - Build tool and dev server
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **Framer Motion 10.16** - Animation library
- **React Router DOM 6.21** - Client-side routing
- **Zustand 4.4** - State management
- **Web Audio API** - Programmatic sound generation

## 📊 State Management

The app uses **Zustand** with localStorage persistence for:
- Theme preferences (dark/light mode)
- Sound settings (on/off)
- High scores for all games
- Settings modal state

## 🔊 Sound System

Custom sound effects generated using Web Audio API:
- **Jump** - Rising pitch for flappy bird
- **Collect** - Success tone for pickups
- **Match** - Confirmation sound
- **Error** - Wrong move indicator
- **Game Over** - Descending failure tone
- **Success** - Victory fanfare

## 📱 Responsive Design

- **Desktop** - Full layout with hover effects
- **Tablet** - Optimized spacing and controls
- **Mobile** - Touch-friendly buttons and swipe gestures

## 🎯 Future Enhancements

Potential features for future versions:
- Online leaderboards
- More games (Tetris, Pong, etc.)
- Multiplayer modes
- Custom themes
- Achievement system
- Social sharing
- Progressive Web App (PWA) support

## 📝 Code Quality

- **Clean Code** - Well-organized and commented
- **Component-based** - Reusable components
- **Performance Optimized** - Efficient rendering
- **Accessibility** - Keyboard navigation support
- **Mobile-first** - Responsive design patterns

## 🐛 Known Issues

None! All games are fully functional and tested.

## 📄 License

This project is open source and available for personal and educational use.

## 👨‍💻 Author

Created with ❤️ by GitHub Copilot

## 🙏 Acknowledgments

- Inspired by classic arcade games
- Neon design trend
- Modern web development best practices

---

**Enjoy playing! 🎮✨**

For issues or suggestions, please open an issue on the repository.
