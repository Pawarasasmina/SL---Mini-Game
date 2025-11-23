import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { saveHighScore, getHighScore } from '../../utils/storage';
import soundManager from '../../utils/sounds';

/**
 * Reaction vs Time Game
 * Click when the screen turns green - tests reaction speed
 */
const ReactionTimeGame = () => {
  const [gameState, setGameState] = useState('idle'); // idle, waiting, ready, clicked, tooEarly
  const [reactionTime, setReactionTime] = useState(null);
  const [times, setTimes] = useState([]);
  const [countdown, setCountdown] = useState(3);
  const { isSoundEnabled } = useStore();
  
  const startTimeRef = useRef(null);
  const timeoutRef = useRef(null);
  const highScore = getHighScore('reactionTime');

  const averageTime = times.length > 0 
    ? Math.round(times.reduce((a, b) => a + b, 0) / times.length)
    : null;

  const bestTime = times.length > 0 ? Math.min(...times) : null;

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const startGame = () => {
    setGameState('countdown');
    setCountdown(3);
    setReactionTime(null);

    const countdownInterval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          startWaiting();
          return 0;
        }
        if (isSoundEnabled) soundManager.click();
        return prev - 1;
      });
    }, 1000);
  };

  const startWaiting = () => {
    setGameState('waiting');
    const randomDelay = 2000 + Math.random() * 4000; // 2-6 seconds

    timeoutRef.current = setTimeout(() => {
      setGameState('ready');
      startTimeRef.current = Date.now();
      if (isSoundEnabled) soundManager.success();
    }, randomDelay);
  };

  const handleClick = () => {
    if (gameState === 'waiting') {
      // Too early!
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setGameState('tooEarly');
      if (isSoundEnabled) soundManager.error();
      return;
    }

    if (gameState === 'ready') {
      const endTime = Date.now();
      const reaction = endTime - startTimeRef.current;
      setReactionTime(reaction);
      
      const newTimes = [...times, reaction];
      setTimes(newTimes);
      
      // Update high score (lower is better)
      const currentBest = Math.min(...newTimes);
      if (!highScore || currentBest < highScore) {
        saveHighScore('reactionTime', currentBest);
      }

      setGameState('clicked');
      if (isSoundEnabled) soundManager.collect();
    }
  };

  const reset = () => {
    setGameState('idle');
    setReactionTime(null);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  };

  const getBackgroundColor = () => {
    switch (gameState) {
      case 'idle':
      case 'countdown':
        return 'bg-gray-100 dark:bg-gray-900';
      case 'waiting':
        return 'bg-red-500';
      case 'ready':
        return 'bg-green-500';
      case 'clicked':
        return 'bg-blue-500';
      case 'tooEarly':
        return 'bg-orange-500';
      default:
        return 'bg-gray-100 dark:bg-gray-900';
    }
  };

  const getMessage = () => {
    switch (gameState) {
      case 'idle':
        return 'Click "Start" to begin';
      case 'countdown':
        return `Get ready... ${countdown}`;
      case 'waiting':
        return 'Wait for green...';
      case 'ready':
        return 'CLICK NOW!';
      case 'clicked':
        return `${reactionTime}ms`;
      case 'tooEarly':
        return 'Too early! Wait for green.';
      default:
        return '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="text-2xl font-bold text-primary">{times.length}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Attempts</div>
        </div>
        <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="text-2xl font-bold text-accent">
            {bestTime ? `${bestTime}ms` : '-'}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Best</div>
        </div>
        <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="text-2xl font-bold text-green-600">
            {averageTime ? `${averageTime}ms` : '-'}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Average</div>
        </div>
      </div>

      {/* Game Area */}
      <motion.div
        onClick={handleClick}
        className={`relative h-96 rounded-2xl ${getBackgroundColor()} transition-colors duration-200 cursor-pointer flex items-center justify-center overflow-hidden`}
        whileHover={{ scale: gameState === 'ready' || gameState === 'waiting' ? 1.02 : 1 }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={gameState}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            className="text-center"
          >
            <div className={`text-5xl font-bold ${
              gameState === 'idle' || gameState === 'countdown' 
                ? 'text-gray-900 dark:text-white' 
                : 'text-white'
            }`}>
              {getMessage()}
            </div>
            
            {gameState === 'clicked' && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mt-4 text-white text-xl"
              >
                {reactionTime < 200 && '🚀 Lightning fast!'}
                {reactionTime >= 200 && reactionTime < 300 && '⚡ Excellent!'}
                {reactionTime >= 300 && reactionTime < 400 && '👍 Good!'}
                {reactionTime >= 400 && '🐌 Keep practicing!'}
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Controls */}
      <div className="flex gap-4 justify-center">
        {(gameState === 'idle' || gameState === 'clicked' || gameState === 'tooEarly') && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startGame}
            className="px-8 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl font-semibold transition-colors"
          >
            {gameState === 'idle' ? 'Start Game' : 'Try Again'}
          </motion.button>
        )}
        
        {times.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setTimes([])}
            className="px-8 py-3 border-2 border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold transition-colors"
          >
            Reset Stats
          </motion.button>
        )}
      </div>

      {/* Instructions */}
      <div className="text-center text-gray-600 dark:text-gray-400 text-sm space-y-2">
        <p>🎯 Wait for the screen to turn <span className="text-green-600 font-semibold">GREEN</span>, then click as fast as you can!</p>
        <p>⚠️ Don't click while it's red or you'll have to restart.</p>
      </div>

      {/* History */}
      {times.length > 0 && (
        <div className="border border-gray-200 dark:border-gray-800 rounded-xl p-4 bg-white dark:bg-gray-900">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Recent Times</h3>
          <div className="flex flex-wrap gap-2">
            {times.slice(-10).reverse().map((time, index) => (
              <motion.div
                key={index}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className={`px-3 py-1 rounded-lg text-sm font-medium ${
                  time === bestTime
                    ? 'bg-accent text-white'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
                }`}
              >
                {time}ms
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ReactionTimeGame;
