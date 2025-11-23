import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { saveHighScore, getHighScore } from '../../utils/storage';
import soundManager from '../../utils/sounds';

/**
 * Shape Memory Flash Game
 * Memorize sequence of shapes and recall them
 */
const ShapeMemoryGame = () => {
  const shapes = ['⬤', '■', '▲', '★', '♦', '♥', '◆', '⬟'];
  const colors = ['#ef4444', '#3b82f6', '#10b981', '#fbbf24', '#a855f7', '#f97316'];

  const [gameState, setGameState] = useState('idle'); // idle, memorize, recall, correct, wrong, finished
  const [level, setLevel] = useState(1);
  const [sequence, setSequence] = useState([]);
  const [userSequence, setUserSequence] = useState([]);
  const [currentOptions, setCurrentOptions] = useState([]);
  const [score, setScore] = useState(0);
  const [showTime, setShowTime] = useState(3000);
  
  const { isSoundEnabled } = useStore();
  const highScore = getHighScore('shapeMemory');

  const generateSequence = (length) => {
    const seq = [];
    for (let i = 0; i < length; i++) {
      seq.push({
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
    return seq;
  };

  const startGame = () => {
    setLevel(1);
    setScore(0);
    startRound(1);
  };

  const startRound = (currentLevel) => {
    const sequenceLength = Math.min(3 + currentLevel, 8);
    const newSequence = generateSequence(sequenceLength);
    setSequence(newSequence);
    setUserSequence([]);
    setGameState('memorize');
    setShowTime(Math.max(3000 - (currentLevel * 200), 1500));

    setTimeout(() => {
      setGameState('recall');
      generateOptions(newSequence);
    }, Math.max(3000 - (currentLevel * 200), 1500));
  };

  const generateOptions = (seq) => {
    const options = [...seq];
    // Add some random decoys
    while (options.length < 12) {
      const decoy = {
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
      };
      options.push(decoy);
    }
    // Shuffle
    setCurrentOptions(options.sort(() => Math.random() - 0.5));
  };

  const handleShapeClick = (shape) => {
    if (gameState !== 'recall') return;

    const newUserSequence = [...userSequence, shape];
    setUserSequence(newUserSequence);

    if (isSoundEnabled) soundManager.click();

    // Check if selection matches
    const currentIndex = newUserSequence.length - 1;
    if (
      shape.shape !== sequence[currentIndex].shape ||
      shape.color !== sequence[currentIndex].color
    ) {
      // Wrong!
      setGameState('wrong');
      if (isSoundEnabled) soundManager.error();
      
      setTimeout(() => {
        setGameState('finished');
        if (score > (highScore || 0)) {
          saveHighScore('shapeMemory', score);
        }
      }, 1500);
      return;
    }

    // Check if sequence complete
    if (newUserSequence.length === sequence.length) {
      setGameState('correct');
      const points = level * 10;
      setScore(prev => prev + points);
      if (isSoundEnabled) soundManager.success();
      
      setTimeout(() => {
        setLevel(prev => prev + 1);
        startRound(level + 1);
      }, 1500);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Stats */}
      {(gameState !== 'idle' && gameState !== 'finished') && (
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-primary">{level}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Level</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-accent">{score}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Score</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-green-600">{sequence.length}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Shapes</div>
          </div>
        </div>
      )}

      {/* Game Area */}
      <div className="relative min-h-[500px] rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-8">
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
                🧠 Shape Memory Flash
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-md text-center">
                Memorize the sequence of shapes and colors, then recall them in order!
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

          {gameState === 'memorize' && (
            <motion.div
              key="memorize"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Memorize This Sequence!
                </h3>
                <p className="text-gray-600 dark:text-gray-400">Remember the order...</p>
              </div>

              <div className="flex flex-wrap justify-center gap-4">
                {sequence.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ scale: 0, rotate: -180 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="w-24 h-24 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-6xl"
                    style={{ color: item.color }}
                  >
                    {item.shape}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {(gameState === 'recall' || gameState === 'correct' || gameState === 'wrong') && (
            <motion.div
              key="recall"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-8"
            >
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  {gameState === 'recall' && 'Select Shapes in Order'}
                  {gameState === 'correct' && '✓ Correct! Next Level...'}
                  {gameState === 'wrong' && '✗ Wrong Order!'}
                </h3>
                <div className="text-gray-600 dark:text-gray-400">
                  Progress: {userSequence.length} / {sequence.length}
                </div>
              </div>

              {/* User's selections so far */}
              {userSequence.length > 0 && (
                <div className="flex flex-wrap justify-center gap-3">
                  {userSequence.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-4xl"
                      style={{ color: item.color }}
                    >
                      {item.shape}
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Options grid */}
              {gameState === 'recall' && (
                <div className="grid grid-cols-4 gap-4">
                  {currentOptions.map((item, index) => (
                    <motion.button
                      key={index}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={() => handleShapeClick(item)}
                      className="aspect-square rounded-xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border-2 border-gray-200 dark:border-gray-700 flex items-center justify-center text-5xl transition-colors"
                      style={{ color: item.color }}
                    >
                      {item.shape}
                    </motion.button>
                  ))}
                </div>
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
              
              <div className="space-y-4 text-center">
                <div>
                  <div className="text-6xl font-bold text-primary">{score}</div>
                  <div className="text-gray-600 dark:text-gray-400 text-xl">Final Score</div>
                </div>
                <div>
                  <div className="text-4xl font-bold text-accent">Level {level}</div>
                  <div className="text-gray-600 dark:text-gray-400">Reached</div>
                </div>
                
                {score > (highScore || 0) && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-2xl text-green-600 font-bold"
                  >
                    🏆 New High Score!
                  </motion.div>
                )}
              </div>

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
        <p>🧠 Memorize the shapes and colors in the correct order</p>
        <p>⏱️ Time gets shorter as levels increase!</p>
      </div>
    </div>
  );
};

export default ShapeMemoryGame;
