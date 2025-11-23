import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { saveHighScore, getHighScore } from '../../utils/storage';
import soundManager from '../../utils/sounds';

/**
 * Speed Typing Race
 * Test typing speed and accuracy with random sentences
 */
const SpeedTypingGame = () => {
  const sentences = [
    "The quick brown fox jumps over the lazy dog.",
    "Programming is the art of algorithm design and implementation.",
    "Practice makes perfect in every skill you pursue.",
    "React hooks revolutionized functional components.",
    "Type fast but never forget about accuracy.",
    "JavaScript is the language of the modern web.",
    "Clean code is better than clever code.",
    "Debugging is twice as hard as writing code.",
    "Good design is as little design as possible.",
    "Simplicity is the ultimate sophistication.",
    "First solve the problem then write the code.",
    "Code never lies comments sometimes do.",
    "Make it work make it right make it fast.",
    "The best error message is the one that never shows up.",
    "Every great developer you know got there by solving problems.",
  ];

  const [gameState, setGameState] = useState('idle'); // idle, playing, finished
  const [targetText, setTargetText] = useState('');
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [errors, setErrors] = useState(0);
  
  const { isSoundEnabled } = useStore();
  const inputRef = useRef(null);
  const timerRef = useRef(null);
  const highScore = getHighScore('speedTyping');

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (gameState === 'playing' && userInput.length > 0 && !startTime) {
      setStartTime(Date.now());
      timerRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 0.1);
      }, 100);
    }
  }, [userInput, gameState, startTime]);

  useEffect(() => {
    if (gameState === 'playing' && userInput === targetText) {
      finishGame();
    }
  }, [userInput, targetText, gameState]);

  useEffect(() => {
    if (gameState === 'playing' && startTime && userInput.length > 0) {
      calculateStats();
    }
  }, [userInput, startTime, gameState]);

  const startGame = () => {
    const randomSentence = sentences[Math.floor(Math.random() * sentences.length)];
    setTargetText(randomSentence);
    setUserInput('');
    setStartTime(null);
    setTimeElapsed(0);
    setWpm(0);
    setAccuracy(100);
    setErrors(0);
    setGameState('playing');
    
    setTimeout(() => {
      if (inputRef.current) inputRef.current.focus();
    }, 100);
  };

  const calculateStats = () => {
    const timeInMinutes = (Date.now() - startTime) / 60000;
    const wordsTyped = userInput.trim().split(' ').length;
    const calculatedWpm = Math.round(wordsTyped / timeInMinutes);
    setWpm(calculatedWpm);

    // Calculate accuracy
    let correctChars = 0;
    for (let i = 0; i < userInput.length; i++) {
      if (userInput[i] === targetText[i]) {
        correctChars++;
      }
    }
    const calculatedAccuracy = Math.round((correctChars / userInput.length) * 100);
    setAccuracy(calculatedAccuracy || 100);
  };

  const finishGame = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setGameState('finished');
    
    const finalScore = Math.round(wpm * (accuracy / 100));
    if (finalScore > (highScore || 0)) {
      saveHighScore('speedTyping', finalScore);
      if (isSoundEnabled) soundManager.success();
    } else {
      if (isSoundEnabled) soundManager.collect();
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setUserInput(value);

    // Track errors
    if (value.length > 0 && value[value.length - 1] !== targetText[value.length - 1]) {
      setErrors(prev => prev + 1);
      if (isSoundEnabled) soundManager.error();
    }
  };

  const getCharacterClass = (index) => {
    if (index >= userInput.length) {
      return 'text-gray-400 dark:text-gray-600';
    }
    if (userInput[index] === targetText[index]) {
      return 'text-green-600 dark:text-green-400';
    }
    return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Stats */}
      {gameState === 'playing' && (
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-primary">{wpm}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">WPM</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-accent">{accuracy}%</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Accuracy</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-orange-600">{timeElapsed.toFixed(1)}s</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Time</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-red-600">{errors}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Errors</div>
          </div>
        </div>
      )}

      {/* Game Area */}
      <div className="relative min-h-96 rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-8">
        <AnimatePresence mode="wait">
          {gameState === 'idle' && (
            <motion.div
              key="idle"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="text-center space-y-6 py-16"
            >
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
                Speed Typing Race ⌨️
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
                Type the displayed text as fast and accurately as possible!
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={startGame}
                className="px-12 py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-xl transition-colors"
              >
                Start Typing
              </motion.button>
            </motion.div>
          )}

          {gameState === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Target Text Display */}
              <div className="p-6 bg-gray-50 dark:bg-gray-800 rounded-xl">
                <div className="text-2xl leading-relaxed font-mono">
                  {targetText.split('').map((char, index) => (
                    <span
                      key={index}
                      className={`${getCharacterClass(index)} transition-colors`}
                    >
                      {char}
                    </span>
                  ))}
                </div>
              </div>

              {/* Input Area */}
              <div className="relative">
                <textarea
                  ref={inputRef}
                  value={userInput}
                  onChange={handleInputChange}
                  className="w-full h-32 p-4 text-xl font-mono rounded-xl border-2 border-primary focus:border-accent outline-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                  placeholder="Start typing here..."
                  spellCheck={false}
                />
                <div className="absolute bottom-4 right-4 text-sm text-gray-500 dark:text-gray-400">
                  {userInput.length} / {targetText.length}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-accent"
                  initial={{ width: 0 }}
                  animate={{ width: `${(userInput.length / targetText.length) * 100}%` }}
                  transition={{ duration: 0.2 }}
                />
              </div>
            </motion.div>
          )}

          {gameState === 'finished' && (
            <motion.div
              key="finished"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="text-center space-y-6 py-8"
            >
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">
                Complete! 🎉
              </h2>
              
              <div className="grid grid-cols-2 gap-6 max-w-lg mx-auto">
                <div className="p-6 rounded-xl bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20">
                  <div className="text-4xl font-bold text-primary">{wpm}</div>
                  <div className="text-gray-600 dark:text-gray-400">Words/Min</div>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20">
                  <div className="text-4xl font-bold text-accent">{accuracy}%</div>
                  <div className="text-gray-600 dark:text-gray-400">Accuracy</div>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-orange-500/10 to-orange-500/5 border border-orange-500/20">
                  <div className="text-4xl font-bold text-orange-600">{timeElapsed.toFixed(1)}s</div>
                  <div className="text-gray-600 dark:text-gray-400">Time Taken</div>
                </div>
                <div className="p-6 rounded-xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20">
                  <div className="text-4xl font-bold text-green-600">
                    {Math.round(wpm * (accuracy / 100))}
                  </div>
                  <div className="text-gray-600 dark:text-gray-400">Final Score</div>
                </div>
              </div>

              {Math.round(wpm * (accuracy / 100)) > (highScore || 0) && (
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
                Type Again
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Instructions */}
      <div className="text-center text-gray-600 dark:text-gray-400 text-sm space-y-2">
        <p>⌨️ Type the text exactly as shown - accuracy matters!</p>
        <p>🎯 Green = correct, Red = wrong character</p>
      </div>
    </div>
  );
};

export default SpeedTypingGame;
