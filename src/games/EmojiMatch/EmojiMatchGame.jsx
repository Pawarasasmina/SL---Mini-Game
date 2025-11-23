import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { saveHighScore, getHighScore } from '../../utils/storage';
import soundManager from '../../utils/sounds';

/**
 * Emoji Match Sprint Game
 * Quickly match the target emoji from a grid
 */
const EmojiMatchGame = () => {
  const emojis = ['😀', '😎', '🤩', '🥳', '😴', '🤔', '😱', '🤗', '🥰', '😤', '🤯', '😇', '🥶', '🔥', '⭐', '💎', '🎯', '🎨', '🎭', '🎪'];

  const [gameState, setGameState] = useState('idle'); // idle, playing, finished
  const [targetEmoji, setTargetEmoji] = useState('');
  const [gridEmojis, setGridEmojis] = useState([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [roundsPlayed, setRoundsPlayed] = useState(0);
  
  const { isSoundEnabled } = useStore();
  const timerRef = useRef(null);
  const highScore = getHighScore('emojiMatch');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const generateRound = () => {
    const target = emojis[Math.floor(Math.random() * emojis.length)];
    setTargetEmoji(target);

    // Generate grid with 1-3 target emojis
    const targetCount = Math.floor(Math.random() * 3) + 1;
    const grid = [];
    
    // Add target emojis
    for (let i = 0; i < targetCount; i++) {
      grid.push({ emoji: target, isTarget: true, id: Math.random() });
    }

    // Fill rest with random emojis
    while (grid.length < 16) {
      const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
      if (randomEmoji !== target) {
        grid.push({ emoji: randomEmoji, isTarget: false, id: Math.random() });
      }
    }

    // Shuffle
    setGridEmojis(grid.sort(() => Math.random() - 0.5));
  };

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setRoundsPlayed(0);
    generateRound();

    // Timer
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const endGame = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameState('finished');
    
    if (score > (highScore || 0)) {
      saveHighScore('emojiMatch', score);
      if (isSoundEnabled) soundManager.success();
    }
  };

  const handleEmojiClick = (item) => {
    if (gameState !== 'playing') return;

    if (item.isTarget) {
      // Correct!
      setScore(prev => prev + 10);
      setStreak(prev => prev + 1);
      if (isSoundEnabled) soundManager.collect();

      // Remove clicked emoji and check if all targets found
      setGridEmojis(prev => {
        const filtered = prev.filter(e => e.id !== item.id);
        const hasMoreTargets = filtered.some(e => e.isTarget);
        
        if (!hasMoreTargets) {
          // Next round
          setTimeout(() => {
            setRoundsPlayed(r => r + 1);
            generateRound();
          }, 300);
        }
        
        return filtered;
      });
    } else {
      // Wrong!
      setStreak(0);
      if (isSoundEnabled) soundManager.error();
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Stats */}
      {gameState === 'playing' && (
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-primary">{timeLeft}s</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Time</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-accent">{score}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Score</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-orange-600">🔥 {streak}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Streak</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-green-600">{roundsPlayed}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Rounds</div>
          </div>
        </div>
      )}

      {/* Game Area */}
      <div className="relative min-h-[550px] rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-8">
        <AnimatePresence mode="wait">
          {gameState === 'idle' && (
            <motion.div
              key="idle"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="flex flex-col items-center justify-center h-full space-y-6 py-16"
            >
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
                😀 Emoji Match Sprint
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-md text-center">
                Find and click all matching emojis as fast as you can!
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={startGame}
                className="px-12 py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-xl transition-colors"
              >
                Start Game
              </motion.button>
            </motion.div>
          )}

          {gameState === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Target Emoji */}
              <div className="text-center space-y-2">
                <div className="text-gray-600 dark:text-gray-400 text-lg font-semibold">
                  Find all:
                </div>
                <motion.div
                  key={targetEmoji}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="text-9xl"
                >
                  {targetEmoji}
                </motion.div>
              </div>

              {/* Emoji Grid */}
              <div className="grid grid-cols-4 gap-4">
                {gridEmojis.map((item) => (
                  <motion.button
                    key={item.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleEmojiClick(item)}
                    className="aspect-square rounded-2xl bg-gray-100 dark:bg-gray-800 hover:bg-primary/10 dark:hover:bg-primary/20 border-2 border-gray-200 dark:border-gray-700 hover:border-primary transition-all flex items-center justify-center text-6xl cursor-pointer"
                  >
                    {item.emoji}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {gameState === 'finished' && (
            <motion.div
              key="finished"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="flex flex-col items-center justify-center h-full space-y-6 py-16"
            >
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">
                Time's Up!
              </h2>
              
              <div className="grid grid-cols-2 gap-6 max-w-lg mx-auto">
                <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 text-center">
                  <div className="text-4xl font-bold text-primary">{score}</div>
                  <div className="text-gray-600 dark:text-gray-400">Final Score</div>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20 text-center">
                  <div className="text-4xl font-bold text-green-600">{roundsPlayed}</div>
                  <div className="text-gray-600 dark:text-gray-400">Rounds</div>
                </div>
              </div>

              {score > (highScore || 0) && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-2xl text-accent font-bold"
                >
                  🏆 New High Score!
                </motion.div>
              )}

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={startGame}
                className="px-12 py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-xl transition-colors"
              >
                Play Again
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Instructions */}
      <div className="text-center text-gray-600 dark:text-gray-400 text-sm space-y-2">
        <p>😀 Click all matching emojis in the grid</p>
        <p>⚡ Wrong clicks break your streak!</p>
      </div>
    </div>
  );
};

export default EmojiMatchGame;
