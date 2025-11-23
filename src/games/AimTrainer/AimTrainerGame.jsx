import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { saveHighScore, getHighScore } from '../../utils/storage';
import soundManager from '../../utils/sounds';

/**
 * Aim Trainer Game
 * FPS-style target shooting game
 */
const AimTrainerGame = () => {
  const [gameState, setGameState] = useState('idle'); // idle, playing, finished
  const [targets, setTargets] = useState([]);
  const [score, setScore] = useState(0);
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [targetId, setTargetId] = useState(0);
  
  const { isSoundEnabled } = useStore();
  const timerRef = useRef(null);
  const targetIntervalRef = useRef(null);
  const highScore = getHighScore('aimTrainer');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (targetIntervalRef.current) clearInterval(targetIntervalRef.current);
    };
  }, []);

  const startGame = () => {
    setGameState('playing');
    setTargets([]);
    setScore(0);
    setHits(0);
    setMisses(0);
    setTimeLeft(30);
    setTargetId(0);

    // Timer countdown
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Spawn targets
    spawnTarget();
    targetIntervalRef.current = setInterval(() => {
      spawnTarget();
    }, 1000);
  };

  const spawnTarget = () => {
    const newTarget = {
      id: Date.now() + Math.random(),
      x: Math.random() * 80 + 5, // 5-85% to keep targets in bounds
      y: Math.random() * 70 + 10, // 10-80% to keep targets in bounds
      size: Math.random() * 30 + 40, // 40-70px
      lifetime: 2000 + Math.random() * 1000, // 2-3 seconds
    };

    setTargets(prev => [...prev, newTarget]);
    setTargetId(prev => prev + 1);

    // Auto remove after lifetime
    setTimeout(() => {
      setTargets(prev => {
        const filtered = prev.filter(t => t.id !== newTarget.id);
        if (prev.length > filtered.length) {
          // Target expired without being hit
          setMisses(m => m + 1);
        }
        return filtered;
      });
    }, newTarget.lifetime);
  };

  const endGame = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (targetIntervalRef.current) clearInterval(targetIntervalRef.current);
    setGameState('finished');
    setTargets([]);
    
    if (score > (highScore || 0)) {
      saveHighScore('aimTrainer', score);
      if (isSoundEnabled) soundManager.success();
    }
  };

  const handleTargetHit = (target) => {
    setTargets(prev => prev.filter(t => t.id !== target.id));
    setHits(prev => prev + 1);
    setScore(prev => prev + Math.round(100 / (target.size / 10))); // Smaller = more points
    if (isSoundEnabled) soundManager.collect();
  };

  const handleMiss = () => {
    if (gameState === 'playing') {
      if (isSoundEnabled) soundManager.error();
    }
  };

  const accuracy = hits + misses > 0 ? Math.round((hits / (hits + misses)) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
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
      <div className="relative">
        <AnimatePresence mode="wait">
          {gameState === 'idle' && (
            <motion.div
              key="idle"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="min-h-[500px] rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-8"
            >
              <div className="text-center space-y-6">
                <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
                  🎯 Aim Trainer
                </h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                  Click the targets as fast as you can! Smaller targets = more points.
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={startGame}
                  className="px-12 py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-xl transition-colors"
                >
                  Start Training
                </motion.button>
              </div>
            </motion.div>
          )}

          {gameState === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleMiss}
              className="relative h-[500px] rounded-2xl border-2 border-primary bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 overflow-hidden cursor-crosshair"
            >
              {/* Crosshair cursor hint */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-gray-300 dark:text-gray-700 text-4xl">
                  +
                </div>
              </div>

              {/* Targets */}
              <AnimatePresence>
                {targets.map(target => (
                  <motion.button
                    key={target.id}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    whileHover={{ scale: 1.1 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTargetHit(target);
                    }}
                    className="absolute rounded-full bg-red-500 hover:bg-red-600 border-4 border-white dark:border-gray-800 shadow-lg cursor-pointer transition-colors"
                    style={{
                      left: `${target.x}%`,
                      top: `${target.y}%`,
                      width: `${target.size}px`,
                      height: `${target.size}px`,
                    }}
                  >
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {gameState === 'finished' && (
            <motion.div
              key="finished"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="min-h-[500px] rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex items-center justify-center p-8"
            >
              <div className="text-center space-y-6">
                <h2 className="text-5xl font-bold text-gray-900 dark:text-white">
                  Training Complete!
                </h2>
                
                <div className="grid grid-cols-2 gap-6 max-w-lg mx-auto">
                  <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                    <div className="text-4xl font-bold text-primary">{score}</div>
                    <div className="text-gray-600 dark:text-gray-400">Final Score</div>
                  </div>
                  <div className="p-6 rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20">
                    <div className="text-4xl font-bold text-green-600">{hits}</div>
                    <div className="text-gray-600 dark:text-gray-400">Targets Hit</div>
                  </div>
                  <div className="p-6 rounded-xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/20">
                    <div className="text-4xl font-bold text-red-600">{misses}</div>
                    <div className="text-gray-600 dark:text-gray-400">Missed</div>
                  </div>
                  <div className="p-6 rounded-xl bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20">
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
                  Train Again
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Instructions */}
      <div className="text-center text-gray-600 dark:text-gray-400 text-sm space-y-2">
        <p>🎯 Click the red targets before they disappear</p>
        <p>🎪 Smaller targets give more points!</p>
      </div>
    </div>
  );
};

export default AimTrainerGame;
