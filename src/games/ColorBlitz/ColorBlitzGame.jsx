import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { saveHighScore, getHighScore } from '../../utils/storage';
import soundManager from '../../utils/sounds';

/**
 * Color Blitz Challenge
 * Stroop effect game - match color name with text color
 */
const ColorBlitzGame = () => {
  const colors = [
    { name: 'RED', value: '#ef4444' },
    { name: 'BLUE', value: '#3b82f6' },
    { name: 'GREEN', value: '#10b981' },
    { name: 'YELLOW', value: '#fbbf24' },
    { name: 'PURPLE', value: '#a855f7' },
    { name: 'ORANGE', value: '#f97316' },
  ];

  const [gameState, setGameState] = useState('idle'); // idle, playing, finished
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [currentWord, setCurrentWord] = useState(null);
  const [currentColor, setCurrentColor] = useState(null);
  const [difficulty, setDifficulty] = useState(1);
  const [feedback, setFeedback] = useState(null);
  
  const { isSoundEnabled } = useStore();
  const timerRef = useRef(null);
  const highScore = getHighScore('colorBlitz');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (gameState === 'playing') {
      generateChallenge();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState, difficulty]);

  const generateChallenge = () => {
    const wordColor = colors[Math.floor(Math.random() * colors.length)];
    const textColor = colors[Math.floor(Math.random() * colors.length)];
    setCurrentWord(wordColor);
    setCurrentColor(textColor);
    setFeedback(null);
  };

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setStreak(0);
    setTimeLeft(30);
    setDifficulty(1);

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
      saveHighScore('colorBlitz', score);
      if (isSoundEnabled) soundManager.success();
    }
  };

  const handleAnswer = (isCorrect) => {
    const playerAnswerCorrect = (currentWord.name === currentColor.name && isCorrect) ||
                                 (currentWord.name !== currentColor.name && !isCorrect);

    if (playerAnswerCorrect) {
      setScore(prev => prev + (1 * difficulty));
      setStreak(prev => {
        const newStreak = prev + 1;
        // Increase difficulty every 5 correct answers
        if (newStreak % 5 === 0 && newStreak > 0) {
          setDifficulty(prev => Math.min(prev + 1, 3));
          setFeedback('💪 Difficulty increased!');
          setTimeout(() => setFeedback(null), 800);
        }
        return newStreak;
      });
      if (isSoundEnabled) soundManager.collect();
    } else {
      setStreak(0);
      setDifficulty(1);
      if (isSoundEnabled) soundManager.error();
    }

    setTimeout(generateChallenge, 200);
  };

  const getDifficultyLabel = () => {
    if (difficulty === 1) return '⭐ Easy';
    if (difficulty === 2) return '⭐⭐ Medium';
    return '⭐⭐⭐ Hard';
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
            <div className="text-3xl font-bold text-green-600">🔥 {streak}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Streak</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-xl font-bold text-orange-600">{getDifficultyLabel()}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Level</div>
          </div>
        </div>
      )}

      {/* Game Area */}
      <div className="relative min-h-96 rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-8">
        <AnimatePresence mode="wait">
          {gameState === 'idle' && (
            <motion.div
              key="idle"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="text-center space-y-6"
            >
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
                Color Blitz Challenge
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Match the <span className="font-bold">word</span> with the{' '}
                <span className="font-bold">text color</span>. Click "Correct" if they match,
                "Wrong" if they don't!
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

          {gameState === 'playing' && currentWord && currentColor && (
            <motion.div
              key="playing"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="text-center space-y-12 w-full"
            >
              <div className="space-y-4">
                <div className="text-gray-600 dark:text-gray-400 text-lg">
                  Does the WORD match the COLOR?
                </div>
                
                <motion.div
                  key={`${currentWord.name}-${currentColor.value}`}
                  initial={{ scale: 1.2, rotateY: -90 }}
                  animate={{ scale: 1, rotateY: 0 }}
                  className="text-8xl font-bold"
                  style={{ color: currentColor.value }}
                >
                  {currentWord.name}
                </motion.div>

                {feedback && (
                  <motion.div
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="text-2xl font-bold text-orange-600"
                  >
                    {feedback}
                  </motion.div>
                )}
              </div>

              <div className="flex gap-6 justify-center">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleAnswer(true)}
                  className="w-40 h-40 rounded-2xl bg-green-500 hover:bg-green-600 text-white font-bold text-2xl shadow-lg transition-colors"
                >
                  ✓<br/>CORRECT
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleAnswer(false)}
                  className="w-40 h-40 rounded-2xl bg-red-500 hover:bg-red-600 text-white font-bold text-2xl shadow-lg transition-colors"
                >
                  ✗<br/>WRONG
                </motion.button>
              </div>
            </motion.div>
          )}

          {gameState === 'finished' && (
            <motion.div
              key="finished"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="text-center space-y-6"
            >
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">
                Game Over!
              </h2>
              <div className="space-y-3">
                <div className="text-6xl font-bold text-primary">{score}</div>
                <div className="text-gray-600 dark:text-gray-400 text-xl">Final Score</div>
                {score > (highScore || 0) && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-2xl text-accent font-bold"
                  >
                    🎉 New High Score!
                  </motion.div>
                )}
                {highScore && (
                  <div className="text-gray-500 dark:text-gray-500">
                    Previous Best: {highScore}
                  </div>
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
        <p>🎯 Quick! Match the word name with its text color</p>
        <p>🔥 Build streaks for bonus points and increased difficulty</p>
      </div>
    </div>
  );
};

export default ColorBlitzGame;
