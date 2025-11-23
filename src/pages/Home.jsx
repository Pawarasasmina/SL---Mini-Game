import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';

/**
 * Home Page Component
 * Displays all available games in a grid layout
 */

// Game data configuration
const games = [
  {
    id: 'snake',
    title: 'Snake Game',
    description: 'Classic snake game - eat food, grow longer, avoid walls and yourself!',
    icon: '🐍',
    color: 'green',
    difficulty: 'Easy'
  },
  {
    id: 'flappyBird',
    title: 'Flappy Bird',
    description: 'Tap to flap and navigate through pipes. How far can you go?',
    icon: '🐦',
    color: 'blue',
    difficulty: 'Hard'
  },
  {
    id: 'reflexTest',
    title: 'Reflex Test',
    description: 'Test your reaction speed! Click as fast as you can when it turns green.',
    icon: '⚡',
    color: 'orange',
    difficulty: 'Easy'
  },
  {
    id: 'memoryMatch',
    title: 'Memory Match',
    description: 'Flip cards and match pairs. Train your memory with this classic game!',
    icon: '🧠',
    color: 'purple',
    difficulty: 'Medium'
  },
  {
    id: 'game2048',
    title: '2048 Game',
    description: 'Slide tiles to combine numbers. Reach 2048 to win!',
    icon: '🎯',
    color: 'pink',
    difficulty: 'Medium'
  },
  {
    id: 'reactionTime',
    title: 'Reaction vs Time',
    description: 'Screen flashes colors - click when green! Test your lightning-fast reflexes.',
    icon: '🎨',
    color: 'blue',
    difficulty: 'Easy'
  },
  {
    id: 'colorBlitz',
    title: 'Color Blitz Challenge',
    description: 'Match color names with text colors. The Stroop effect will challenge you!',
    icon: '🌈',
    color: 'purple',
    difficulty: 'Medium'
  },
  {
    id: 'speedTyping',
    title: 'Speed Typing Race',
    description: 'Type sentences as fast as possible. Track your WPM and accuracy!',
    icon: '⌨️',
    color: 'green',
    difficulty: 'Easy'
  },
  {
    id: 'aimTrainer',
    title: 'Aim Trainer',
    description: 'FPS-style target practice. Click targets before they disappear!',
    icon: '🎯',
    color: 'orange',
    difficulty: 'Medium'
  },
  {
    id: 'brainDice',
    title: 'Brain Dice Match',
    description: 'Predict dice rolls - Higher, Lower, or Equal. Build epic streaks!',
    icon: '🎲',
    color: 'blue',
    difficulty: 'Easy'
  },
  {
    id: 'shapeMemory',
    title: 'Shape Memory Flash',
    description: 'Memorize shape sequences and recall them. Progressive difficulty levels!',
    icon: '🔷',
    color: 'purple',
    difficulty: 'Hard'
  },
  {
    id: 'whackAMole',
    title: 'Whack-a-Mole',
    description: 'Modern mole-whacking with smooth animations. Fast reflexes required!',
    icon: '🔨',
    color: 'green',
    difficulty: 'Easy'
  },
  {
    id: 'fallingBall',
    title: 'Falling Ball Dodge',
    description: 'Control a ball and dodge falling obstacles. Survive as long as you can!',
    icon: '⚽',
    color: 'orange',
    difficulty: 'Medium'
  },
  {
    id: 'emojiMatch',
    title: 'Emoji Match Sprint',
    description: 'Find matching emojis in a grid against the clock. Build streaks!',
    icon: '😀',
    color: 'pink',
    difficulty: 'Easy'
  },
  {
    id: 'pathFinder',
    title: 'Path Finder Maze',
    description: 'Draw from start to end without touching walls. Glow trail effects!',
    icon: '🧭',
    color: 'blue',
    difficulty: 'Hard'
  }
];

const Home = () => {
  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-4 max-w-3xl mx-auto"
      >
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white tracking-tight">
          Welcome to Mini Game Hub
        </h1>
        
        <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-400 leading-relaxed">
          Choose your favorite game and challenge yourself. Track your progress with automatic high score saving.
        </p>

        {/* Stats Cards */}
        <div className="flex flex-wrap justify-center gap-4 pt-6">
          <div className="px-5 py-2.5 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <span className="font-semibold text-gray-900 dark:text-white">{games.length}</span>
            <span className="text-gray-600 dark:text-gray-400 ml-2">Games</span>
          </div>
          <div className="px-5 py-2.5 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
            <span className="font-semibold text-gray-900 dark:text-white">100%</span>
            <span className="text-gray-600 dark:text-gray-400 ml-2">Free</span>
          </div>
          <div className="px-5 py-2.5 rounded-full bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800">
            <span className="font-semibold text-primary-600 dark:text-primary-400">Online</span>
          </div>
        </div>
      </motion.div>

      {/* Games Grid */}
      <div className="space-y-6">
        <h2 className="text-2xl sm:text-3xl font-semibold text-gray-900 dark:text-white text-center">
          Choose Your Game
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <GameCard {...game} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Features */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50 p-8"
      >
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-6 text-center">
          Features
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          <div className="space-y-2">
            <div className="text-3xl">⌨️</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Keyboard</p>
          </div>
          <div className="space-y-2">
            <div className="text-3xl">📱</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Touch</p>
          </div>
          <div className="space-y-2">
            <div className="text-3xl">🔊</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Sound</p>
          </div>
          <div className="space-y-2">
            <div className="text-3xl">🏆</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Scores</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Home;
