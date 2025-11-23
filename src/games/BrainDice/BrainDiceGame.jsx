import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { saveHighScore, getHighScore } from '../../utils/storage';
import soundManager from '../../utils/sounds';

/**
 * Brain Dice Match Game
 * Predict if next dice will be Higher, Lower, or Equal
 */
const BrainDiceGame = () => {
  const [gameState, setGameState] = useState('idle'); // idle, playing, result, finished
  const [currentDice, setCurrentDice] = useState(null);
  const [nextDice, setNextDice] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  
  const { isSoundEnabled } = useStore();
  const highScore = getHighScore('brainDice');

  const rollDice = () => {
    return Math.floor(Math.random() * 6) + 1;
  };

  const startGame = () => {
    const firstRoll = rollDice();
    setCurrentDice(firstRoll);
    setNextDice(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setGameState('playing');
  };

  const handleChoice = async (choice) => {
    if (isRolling || gameState !== 'playing') return;

    setIsRolling(true);
    if (isSoundEnabled) soundManager.click();

    // Animate dice roll
    const rollAnimation = setInterval(() => {
      setNextDice(rollDice());
    }, 100);

    setTimeout(() => {
      clearInterval(rollAnimation);
      const result = rollDice();
      setNextDice(result);
      setIsRolling(false);

      // Check if prediction was correct
      const isCorrect =
        (choice === 'higher' && result > currentDice) ||
        (choice === 'lower' && result < currentDice) ||
        (choice === 'equal' && result === currentDice);

      if (isCorrect) {
        const points = choice === 'equal' ? 5 : 1; // Equal is harder
        setScore(prev => prev + points);
        setStreak(prev => {
          const newStreak = prev + 1;
          setBestStreak(current => Math.max(current, newStreak));
          return newStreak;
        });
        if (isSoundEnabled) soundManager.collect();
      } else {
        setStreak(0);
        if (isSoundEnabled) soundManager.error();
      }

      setGameState('result');
      
      // Auto continue after showing result
      setTimeout(() => {
        if (isCorrect) {
          setCurrentDice(result);
          setNextDice(null);
          setGameState('playing');
        } else {
          // Game over
          setGameState('finished');
          if (score > (highScore || 0)) {
            saveHighScore('brainDice', score);
            if (isSoundEnabled) soundManager.success();
          }
        }
      }, 1500);
    }, 1000);
  };

  const getDiceDisplay = (value) => {
    const dots = {
      1: [[2, 2]],
      2: [[1, 1], [3, 3]],
      3: [[1, 1], [2, 2], [3, 3]],
      4: [[1, 1], [1, 3], [3, 1], [3, 3]],
      5: [[1, 1], [1, 3], [2, 2], [3, 1], [3, 3]],
      6: [[1, 1], [1, 3], [2, 1], [2, 3], [3, 1], [3, 3]],
    };

    return dots[value] || [];
  };

  const DiceComponent = ({ value, label }) => (
    <div className="flex flex-col items-center space-y-3">
      <div className="text-sm font-semibold text-gray-600 dark:text-gray-400">{label}</div>
      <motion.div
        animate={isRolling ? { rotate: [0, 360] } : {}}
        transition={{ duration: 0.5, repeat: isRolling ? Infinity : 0 }}
        className="relative w-28 h-28 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border-4 border-gray-200 dark:border-gray-700"
      >
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 p-3">
          {Array.from({ length: 9 }).map((_, index) => {
            const row = Math.floor(index / 3) + 1;
            const col = (index % 3) + 1;
            const isActive = value && getDiceDisplay(value).some(([r, c]) => r === row && c === col);
            
            return (
              <div key={index} className="flex items-center justify-center">
                {isActive && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-4 h-4 bg-primary rounded-full"
                  />
                )}
              </div>
            );
          })}
        </div>
      </motion.div>
      {value !== null && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-3xl font-bold text-gray-900 dark:text-white"
        >
          {value}
        </motion.div>
      )}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Stats */}
      {(gameState === 'playing' || gameState === 'result') && (
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-primary">{score}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Score</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-orange-600">🔥 {streak}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Current Streak</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-accent">⭐ {bestStreak}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Best Streak</div>
          </div>
        </div>
      )}

      {/* Game Area */}
      <div className="relative min-h-[500px] rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8">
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
                🎲 Brain Dice Match
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-md text-center">
                Predict if the next dice will be Higher, Lower, or Equal to the current one!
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

          {(gameState === 'playing' || gameState === 'result') && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              {/* Dice Display */}
              <div className="flex justify-center items-center gap-12">
                <DiceComponent value={currentDice} label="Current" />
                
                <div className="text-4xl text-gray-400 dark:text-gray-600">VS</div>
                
                <DiceComponent value={nextDice} label="Next" />
              </div>

              {/* Result Message */}
              {gameState === 'result' && nextDice !== null && (
                <motion.div
                  initial={{ scale: 0, y: 20 }}
                  animate={{ scale: 1, y: 0 }}
                  className="text-center"
                >
                  {nextDice > currentDice && (
                    <div className="text-3xl font-bold text-green-600">Higher! ⬆️</div>
                  )}
                  {nextDice < currentDice && (
                    <div className="text-3xl font-bold text-red-600">Lower! ⬇️</div>
                  )}
                  {nextDice === currentDice && (
                    <div className="text-3xl font-bold text-accent">Equal! 🎯</div>
                  )}
                </motion.div>
              )}

              {/* Choice Buttons */}
              {gameState === 'playing' && !isRolling && (
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="flex justify-center gap-4"
                >
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleChoice('lower')}
                    className="px-8 py-4 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold text-lg transition-colors"
                  >
                    ⬇️ LOWER
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleChoice('equal')}
                    className="px-8 py-4 bg-accent hover:bg-accent/90 text-white rounded-xl font-bold text-lg transition-colors"
                  >
                    = EQUAL
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleChoice('higher')}
                    className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white rounded-xl font-bold text-lg transition-colors"
                  >
                    ⬆️ HIGHER
                  </motion.button>
                </motion.div>
              )}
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
              
              <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">
                <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 text-center">
                  <div className="text-4xl font-bold text-primary">{score}</div>
                  <div className="text-gray-600 dark:text-gray-400">Final Score</div>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 text-center">
                  <div className="text-4xl font-bold text-accent">{bestStreak}</div>
                  <div className="text-gray-600 dark:text-gray-400">Best Streak</div>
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
        <p>🎲 Predict the next dice roll - Higher, Lower, or Equal</p>
        <p>🔥 Build streaks for glory! Equal predictions worth 5 points!</p>
      </div>
    </div>
  );
};

export default BrainDiceGame;
