import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import soundManager from '../../utils/sounds';

/**
 * Reflex Speed Test Component
 * Test your reaction time by clicking when the box turns green
 * Measures reaction time in milliseconds
 */

const ReflexTest = () => {
  const [gameState, setGameState] = useState('idle'); // idle, waiting, ready, clicked, tooEarly
  const [reactionTime, setReactionTime] = useState(null);
  const [bestTime, setBestTime] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const startTimeRef = useRef(null);
  const timeoutRef = useRef(null);

  const { updateHighScore, highScores } = useStore();
  const savedBestTime = highScores.reflexTest || 0;

  useEffect(() => {
    if (savedBestTime > 0) {
      setBestTime(savedBestTime);
    }
  }, [savedBestTime]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Start test
  const startTest = () => {
    soundManager.click();
    setGameState('waiting');
    setReactionTime(null);

    // Random delay between 1-5 seconds
    const delay = Math.random() * 4000 + 1000;

    timeoutRef.current = setTimeout(() => {
      setGameState('ready');
      startTimeRef.current = Date.now();
      soundManager.success();
    }, delay);
  };

  // Handle click
  const handleClick = () => {
    if (gameState === 'waiting') {
      // Too early!
      soundManager.error();
      setGameState('tooEarly');
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      return;
    }

    if (gameState === 'ready') {
      // Calculate reaction time
      const endTime = Date.now();
      const time = endTime - startTimeRef.current;
      setReactionTime(time);
      soundManager.collect();

      // Update attempts
      const newAttempts = [...attempts, time];
      setAttempts(newAttempts);

      // Update best time
      if (!bestTime || time < bestTime) {
        setBestTime(time);
        updateHighScore('reflexTest', Math.round(10000 / time)); // Convert to score (lower time = higher score)
      }

      setGameState('clicked');
    }
  };

  // Reset
  const reset = () => {
    soundManager.click();
    setGameState('idle');
    setReactionTime(null);
  };

  // Calculate average
  const averageTime = attempts.length > 0
    ? Math.round(attempts.reduce((a, b) => a + b, 0) / attempts.length)
    : null;

  // Get rating
  const getRating = (time) => {
    if (time < 200) return { text: 'SUPERHUMAN! 🚀', color: 'text-neon-pink' };
    if (time < 250) return { text: 'EXCELLENT! ⚡', color: 'text-neon-blue' };
    if (time < 300) return { text: 'GREAT! 🎯', color: 'text-neon-green' };
    if (time < 400) return { text: 'GOOD! 👍', color: 'text-yellow-400' };
    if (time < 500) return { text: 'NOT BAD! 👌', color: 'text-orange-400' };
    return { text: 'KEEP TRYING! 💪', color: 'text-red-400' };
  };

  const getStateConfig = () => {
    switch (gameState) {
      case 'idle':
        return {
          bg: 'bg-gradient-to-br from-gray-800 to-gray-900',
          border: 'border-gray-600',
          text: 'Click to Start',
          emoji: '🎯',
          cursor: 'cursor-pointer'
        };
      case 'waiting':
        return {
          bg: 'bg-gradient-to-br from-red-900 to-red-800',
          border: 'border-red-500',
          text: 'Wait for Green...',
          emoji: '⏳',
          cursor: 'cursor-wait'
        };
      case 'ready':
        return {
          bg: 'bg-gradient-to-br from-neon-green to-green-500',
          border: 'border-neon-green shadow-neon-green',
          text: 'CLICK NOW!',
          emoji: '⚡',
          cursor: 'cursor-pointer'
        };
      case 'clicked':
        return {
          bg: 'bg-gradient-to-br from-blue-900 to-blue-800',
          border: 'border-neon-blue',
          text: `${reactionTime}ms`,
          emoji: '✅',
          cursor: 'cursor-default'
        };
      case 'tooEarly':
        return {
          bg: 'bg-gradient-to-br from-red-900 to-red-800',
          border: 'border-red-500',
          text: 'Too Early!',
          emoji: '❌',
          cursor: 'cursor-not-allowed'
        };
      default:
        return {};
    }
  };

  const config = getStateConfig();
  const rating = reactionTime ? getRating(reactionTime) : null;

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Stats Display */}
      <div className="flex flex-wrap justify-center gap-4 w-full">
        <div className="glass px-6 py-3 rounded-lg border border-neon-blue/30 flex-1 min-w-[150px]">
          <div className="text-gray-400 text-sm">Best Time</div>
          <div className="text-2xl font-bold text-neon-blue">
            {bestTime ? `${bestTime}ms` : '-'}
          </div>
        </div>
        <div className="glass px-6 py-3 rounded-lg border border-neon-purple/30 flex-1 min-w-[150px]">
          <div className="text-gray-400 text-sm">Average</div>
          <div className="text-2xl font-bold text-neon-purple">
            {averageTime ? `${averageTime}ms` : '-'}
          </div>
        </div>
        <div className="glass px-6 py-3 rounded-lg border border-neon-green/30 flex-1 min-w-[150px]">
          <div className="text-gray-400 text-sm">Attempts</div>
          <div className="text-2xl font-bold text-neon-green">{attempts.length}</div>
        </div>
      </div>

      {/* Game Area */}
      <motion.div
        onClick={gameState === 'idle' ? startTest : gameState === 'ready' || gameState === 'waiting' ? handleClick : null}
        whileHover={{ scale: gameState !== 'clicked' && gameState !== 'tooEarly' ? 1.02 : 1 }}
        whileTap={{ scale: gameState !== 'clicked' && gameState !== 'tooEarly' ? 0.98 : 1 }}
        className={`
          relative w-full max-w-2xl h-96 rounded-2xl border-4 
          ${config.bg} ${config.border} ${config.cursor}
          transition-all duration-300 overflow-hidden
          flex flex-col items-center justify-center
        `}
      >
        {/* Animated background effect */}
        {gameState === 'ready' && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
            animate={{ x: [-200, 800] }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={gameState}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ duration: 0.3 }}
            className="relative z-10 text-center space-y-4"
          >
            {/* Emoji */}
            <motion.div
              className="text-8xl"
              animate={gameState === 'ready' ? { 
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0]
              } : {}}
              transition={{ duration: 0.5, repeat: gameState === 'ready' ? Infinity : 0 }}
            >
              {config.emoji}
            </motion.div>

            {/* Text */}
            <motion.h2
              className="text-4xl md:text-6xl font-bold text-white font-retro"
              animate={gameState === 'ready' ? {
                textShadow: [
                  '0 0 20px rgba(0,255,0,0.5)',
                  '0 0 40px rgba(0,255,0,0.8)',
                  '0 0 20px rgba(0,255,0,0.5)',
                ]
              } : {}}
              transition={{ duration: 0.5, repeat: gameState === 'ready' ? Infinity : 0 }}
            >
              {config.text}
            </motion.h2>

            {/* Rating for clicked state */}
            {gameState === 'clicked' && rating && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`text-2xl font-bold ${rating.color}`}
              >
                {rating.text}
              </motion.div>
            )}

            {/* Instructions */}
            {gameState === 'idle' && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-gray-400 text-lg"
              >
                Test your reaction speed!
              </motion.p>
            )}

            {gameState === 'tooEarly' && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-red-400 text-lg"
              >
                You clicked too early! Wait for green.
              </motion.p>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Control Buttons */}
      <div className="flex gap-4">
        {(gameState === 'clicked' || gameState === 'tooEarly') && (
          <>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={startTest}
              className="glass px-8 py-4 rounded-lg border-2 border-neon-green hover:border-neon-green/50 bg-neon-green/20 font-bold text-neon-green shadow-neon-green transition-all"
            >
              🔄 Try Again
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={reset}
              className="glass px-8 py-4 rounded-lg border-2 border-gray-500 hover:border-gray-400 bg-gray-500/20 font-bold text-gray-300 transition-all"
            >
              ↩️ Reset
            </motion.button>
          </>
        )}
      </div>

      {/* Attempt History */}
      {attempts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-xl p-6 border border-neon-purple/30 w-full max-w-2xl"
        >
          <h3 className="text-xl font-bold text-white mb-4 flex items-center space-x-2">
            <span>📊</span>
            <span>Recent Attempts</span>
          </h3>
          <div className="grid grid-cols-5 gap-2">
            {attempts.slice(-10).reverse().map((time, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className={`
                  glass px-3 py-2 rounded-lg text-center border
                  ${time === bestTime ? 'border-neon-blue bg-neon-blue/20' : 'border-gray-600'}
                `}
              >
                <div className="text-xs text-gray-400">#{attempts.length - index}</div>
                <div className={`text-sm font-bold ${time === bestTime ? 'text-neon-blue' : 'text-white'}`}>
                  {time}ms
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Info */}
      <div className="text-center text-gray-400 text-sm max-w-md space-y-2">
        <p>💡 Average human reaction time is around 250-300ms</p>
        <p>🏆 Under 200ms is considered exceptional!</p>
      </div>
    </div>
  );
};

export default ReflexTest;
