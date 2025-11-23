import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect } from 'react';

// Import all game components
import SnakeGame from '../games/Snake/SnakeGame';
import FlappyBirdGame from '../games/FlappyBird/FlappyBirdGame';
import ReflexTest from '../games/ReflexTest/ReflexTest';
import MemoryMatch from '../games/MemoryMatch/MemoryMatch';
import Game2048 from '../games/Game2048/Game2048';
import ReactionTimeGame from '../games/ReactionTime/ReactionTimeGame';
import ColorBlitzGame from '../games/ColorBlitz/ColorBlitzGame';
import SpeedTypingGame from '../games/SpeedTyping/SpeedTypingGame';
import AimTrainerGame from '../games/AimTrainer/AimTrainerGame';
import BrainDiceGame from '../games/BrainDice/BrainDiceGame';
import ShapeMemoryGame from '../games/ShapeMemory/ShapeMemoryGame';
import WhackAMoleGame from '../games/WhackAMole/WhackAMoleGame';
import FallingBallGame from '../games/FallingBall/FallingBallGame';
import EmojiMatchGame from '../games/EmojiMatch/EmojiMatchGame';
import PathFinderGame from '../games/PathFinder/PathFinderGame';
import soundManager from '../utils/sounds';

/**
 * GamePage Component
 * Wrapper page for individual games with back button and instructions
 */

const gameComponents = {
  snake: SnakeGame,
  flappyBird: FlappyBirdGame,
  reflexTest: ReflexTest,
  memoryMatch: MemoryMatch,
  game2048: Game2048,
  reactionTime: ReactionTimeGame,
  colorBlitz: ColorBlitzGame,
  speedTyping: SpeedTypingGame,
  aimTrainer: AimTrainerGame,
  brainDice: BrainDiceGame,
  shapeMemory: ShapeMemoryGame,
  whackAMole: WhackAMoleGame,
  fallingBall: FallingBallGame,
  emojiMatch: EmojiMatchGame,
  pathFinder: PathFinderGame,
};

const gameInfo = {
  snake: {
    title: 'Snake Game',
    instructions: 'Use arrow keys or WASD to control the snake. Eat food to grow. Avoid walls and yourself!',
    controls: ['⬆️ Up: ↑ or W', '⬇️ Down: ↓ or S', '⬅️ Left: ← or A', '➡️ Right: → or D']
  },
  flappyBird: {
    title: 'Flappy Bird',
    instructions: 'Press Space or click to flap. Navigate through pipes without hitting them!',
    controls: ['🐦 Flap: Space or Click', '🎮 Mobile: Tap screen']
  },
  reflexTest: {
    title: 'Reflex Speed Test',
    instructions: 'Wait for the box to turn green, then click as fast as possible!',
    controls: ['🖱️ Click when green', '⏱️ Beat your best time']
  },
  memoryMatch: {
    title: 'Memory Match',
    instructions: 'Click cards to flip them. Match all pairs to win!',
    controls: ['🖱️ Click to flip cards', '🧠 Remember positions']
  },
  game2048: {
    title: '2048 Game',
    instructions: 'Use arrow keys to slide tiles. Combine matching numbers to reach 2048!',
    controls: ['⬆️⬇️⬅️➡️ Arrow keys', '📱 Mobile: Swipe']
  },
  reactionTime: {
    title: 'Reaction vs Time',
    instructions: 'Wait for the screen to turn green, then click as fast as you can!',
    controls: ['🖱️ Click when green', '⚡ Track your fastest time']
  },
  colorBlitz: {
    title: 'Color Blitz Challenge',
    instructions: 'Does the word match the color? Click Correct or Wrong as fast as possible!',
    controls: ['✓ Correct button', '✗ Wrong button']
  },
  speedTyping: {
    title: 'Speed Typing Race',
    instructions: 'Type the displayed text as quickly and accurately as possible!',
    controls: ['⌨️ Type the text', '📊 Track WPM & accuracy']
  },
  aimTrainer: {
    title: 'Aim Trainer',
    instructions: 'Click the red targets before they disappear. Smaller targets = more points!',
    controls: ['🎯 Click targets', '⚡ Fast reflexes needed']
  },
  brainDice: {
    title: 'Brain Dice Match',
    instructions: 'Predict if the next dice will be Higher, Lower, or Equal!',
    controls: ['⬆️ Higher', '⬇️ Lower', '= Equal']
  },
  shapeMemory: {
    title: 'Shape Memory Flash',
    instructions: 'Memorize the sequence of shapes and colors, then recall them in order!',
    controls: ['👁️ Memorize sequence', '🖱️ Click shapes in order']
  },
  whackAMole: {
    title: 'Whack-a-Mole',
    instructions: 'Click the moles before they disappear back into their holes!',
    controls: ['🔨 Click moles', '⚡ Quick reflexes']
  },
  fallingBall: {
    title: 'Falling Ball Dodge',
    instructions: 'Use arrow keys or A/D to dodge falling obstacles!',
    controls: ['⬅️➡️ Arrow keys or A/D', '🎯 Dodge obstacles']
  },
  emojiMatch: {
    title: 'Emoji Match Sprint',
    instructions: 'Find and click all matching emojis in the grid as fast as you can!',
    controls: ['🖱️ Click matching emojis', '⏱️ Beat the clock']
  },
  pathFinder: {
    title: 'Path Finder Maze',
    instructions: 'Drag from start (green) to end (red) without touching the walls!',
    controls: ['🖱️ Click & drag', '🎨 Glow trail effect']
  }
};

const GamePage = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const GameComponent = gameComponents[gameId];
  const info = gameInfo[gameId];

  useEffect(() => {
    if (!GameComponent) {
      navigate('/');
    }
  }, [GameComponent, navigate]);

  const handleBack = () => {
    soundManager.click();
    navigate('/');
  };

  if (!GameComponent || !info) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6"
    >
      {/* Header with back button */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <motion.button
          whileHover={{ scale: 1.02, x: -4 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleBack}
          className="px-6 py-3 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-primary dark:hover:border-primary bg-white dark:bg-gray-900 transition-all flex items-center space-x-2 group"
        >
          <svg className="w-5 h-5 text-gray-600 dark:text-gray-400 group-hover:text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="font-semibold text-gray-900 dark:text-white">Back to Games</span>
        </motion.button>

        <div className="px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <span className="text-gray-500 dark:text-gray-400 text-sm">Playing:</span>
          <span className="text-primary font-bold ml-2">{info.title}</span>
        </div>
      </div>

      {/* Instructions Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl p-6 border border-gray-200 dark:border-gray-800 bg-gradient-to-br from-primary/5 to-accent/5"
      >
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-3 flex items-center space-x-2">
          <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
          <span>How to Play</span>
        </h2>
        <p className="text-gray-700 dark:text-gray-300 mb-4">{info.instructions}</p>
        <div className="flex flex-wrap gap-3">
          {info.controls.map((control, index) => (
            <div
              key={index}
              className="px-4 py-2 rounded-lg text-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800"
            >
              {control}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Game Container */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="rounded-xl p-4 md:p-8 border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900"
      >
        <GameComponent />
      </motion.div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center text-gray-500 dark:text-gray-400 text-sm space-y-2"
      >
        <p className="flex items-center justify-center space-x-2">
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <span>Your high scores are automatically saved locally</span>
        </p>
      </motion.div>
    </motion.div>
  );
};

export default GamePage;
