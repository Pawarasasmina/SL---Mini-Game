import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { saveHighScore, getHighScore } from '../../utils/storage';
import soundManager from '../../utils/sounds';

/**
 * Whack-a-Mole Game
 * Modern version with grid and animations
 */
const WhackAMoleGame = () => {
  const GRID_SIZE = 9; // 3x3 grid
  const GAME_DURATION = 30;

  const [gameState, setGameState] = useState('idle'); // idle, playing, finished
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [activeMoles, setActiveMoles] = useState(new Set());
  const [missedMoles, setMissedMoles] = useState(0);
  const [hits, setHits] = useState(0);
  
  const { isSoundEnabled } = useStore();
  const timerRef = useRef(null);
  const moleIntervalRef = useRef(null);
  const highScore = getHighScore('whackAMole');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (moleIntervalRef.current) clearInterval(moleIntervalRef.current);
    };
  }, []);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setActiveMoles(new Set());
    setMissedMoles(0);
    setHits(0);

    // Game timer
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Mole spawner
    spawnMole();
    moleIntervalRef.current = setInterval(() => {
      spawnMole();
    }, 800);
  };

  const spawnMole = () => {
    const position = Math.floor(Math.random() * GRID_SIZE);
    
    setActiveMoles(prev => {
      const newSet = new Set(prev);
      newSet.add(position);
      return newSet;
    });

    // Auto hide mole after 1.5 seconds
    setTimeout(() => {
      setActiveMoles(prev => {
        const newSet = new Set(prev);
        if (newSet.has(position)) {
          newSet.delete(position);
          setMissedMoles(m => m + 1);
        }
        return newSet;
      });
    }, 1500);
  };

  const endGame = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (moleIntervalRef.current) clearInterval(moleIntervalRef.current);
    setGameState('finished');
    setActiveMoles(new Set());
    
    if (score > (highScore || 0)) {
      saveHighScore('whackAMole', score);
      if (isSoundEnabled) soundManager.success();
    }
  };

  const whackMole = (position) => {
    if (!activeMoles.has(position) || gameState !== 'playing') return;

    setActiveMoles(prev => {
      const newSet = new Set(prev);
      newSet.delete(position);
      return newSet;
    });

    setScore(prev => prev + 10);
    setHits(prev => prev + 1);
    if (isSoundEnabled) soundManager.collect();
  };

  const accuracy = (hits + missedMoles) > 0 
    ? Math.round((hits / (hits + missedMoles)) * 100) 
    : 0;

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
            <div className="text-3xl font-bold text-green-600">{hits}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Hits</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-orange-600">{accuracy}%</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Accuracy</div>
          </div>
        </div>
      )}

      {/* Game Area */}
      <div className="relative min-h-[500px] rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-gradient-to-br from-green-50 to-green-100 dark:from-gray-900 dark:to-gray-800 p-8">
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
                🔨 Whack-a-Mole
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-md text-center">
                Click the moles before they disappear! Fast reflexes required!
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={startGame}
                className="px-12 py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-xl transition-colors"
              >
                Start Whacking!
              </motion.button>
            </motion.div>
          )}

          {gameState === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-3 gap-4"
            >
              {Array.from({ length: GRID_SIZE }).map((_, index) => (
                <motion.button
                  key={index}
                  onClick={() => whackMole(index)}
                  className="aspect-square rounded-2xl bg-green-800 dark:bg-gray-700 border-4 border-green-900 dark:border-gray-600 relative overflow-hidden cursor-pointer transition-all hover:border-primary"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {/* Hole background */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black/50 rounded-xl" />
                  
                  {/* Mole */}
                  <AnimatePresence>
                    {activeMoles.has(index) && (
                      <motion.div
                        initial={{ y: '100%', scale: 0 }}
                        animate={{ y: '0%', scale: 1 }}
                        exit={{ y: '100%', scale: 0 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                        className="absolute inset-0 flex items-center justify-center text-6xl"
                      >
                        🐹
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.button>
              ))}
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
                Game Over!
              </h2>
              
              <div className="grid grid-cols-2 gap-6 max-w-lg mx-auto">
                <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 text-center">
                  <div className="text-4xl font-bold text-primary">{score}</div>
                  <div className="text-gray-600 dark:text-gray-400">Final Score</div>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20 text-center">
                  <div className="text-4xl font-bold text-green-600">{hits}</div>
                  <div className="text-gray-600 dark:text-gray-400">Moles Whacked</div>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/20 text-center">
                  <div className="text-4xl font-bold text-red-600">{missedMoles}</div>
                  <div className="text-gray-600 dark:text-gray-400">Missed</div>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 text-center">
                  <div className="text-4xl font-bold text-accent">{accuracy}%</div>
                  <div className="text-gray-600 dark:text-gray-400">Accuracy</div>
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
        <p>🐹 Click the moles before they disappear!</p>
        <p>⚡ Quick reflexes = higher score!</p>
      </div>
    </div>
  );
};

export default WhackAMoleGame;
