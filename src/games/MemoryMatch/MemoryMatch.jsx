import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import soundManager from '../../utils/sounds';

/**
 * Memory Match Game Component
 * Flip cards to find matching pairs
 * Features timer, moves counter, and difficulty levels
 */

// Card emojis
const CARD_EMOJIS = ['🎮', '🎯', '🎲', '🎪', '🎨', '🎭', '🎸', '🎺', '🎻', '🎹', '🎬', '🎤'];

const MemoryMatch = () => {
  const [cards, setCards] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [difficulty, setDifficulty] = useState('medium'); // easy, medium, hard

  const { updateHighScore, highScores } = useStore();
  const highScore = highScores.memoryMatch || 0;

  // Difficulty settings
  const difficultySettings = {
    easy: { pairs: 6, cols: 3 },
    medium: { pairs: 8, cols: 4 },
    hard: { pairs: 12, cols: 4 }
  };

  const { pairs, cols } = difficultySettings[difficulty];

  // Initialize cards
  const initializeCards = useCallback(() => {
    const selectedEmojis = CARD_EMOJIS.slice(0, pairs);
    const cardPairs = [...selectedEmojis, ...selectedEmojis];
    
    // Shuffle cards
    const shuffled = cardPairs
      .map((emoji, index) => ({ id: index, emoji, isFlipped: false, isMatched: false }))
      .sort(() => Math.random() - 0.5);
    
    return shuffled;
  }, [pairs]);

  // Start game
  const startGame = () => {
    soundManager.click();
    setCards(initializeCards());
    setFlippedIndices([]);
    setMatchedPairs([]);
    setMoves(0);
    setTime(0);
    setGameWon(false);
    setIsPlaying(true);
  };

  // Timer
  useEffect(() => {
    let interval;
    if (isPlaying && !gameWon) {
      interval = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, gameWon]);

  // Handle card click
  const handleCardClick = (index) => {
    if (!isPlaying || gameWon) return;
    if (flippedIndices.includes(index)) return;
    if (matchedPairs.includes(cards[index].emoji)) return;
    if (flippedIndices.length >= 2) return;

    soundManager.click();
    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    // Check for match when 2 cards are flipped
    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      
      if (cards[first].emoji === cards[second].emoji) {
        // Match found!
        soundManager.match();
        setMatchedPairs([...matchedPairs, cards[first].emoji]);
        setFlippedIndices([]);
      } else {
        // No match - flip back after delay
        soundManager.error();
        setTimeout(() => {
          setFlippedIndices([]);
        }, 1000);
      }
    }
  };

  // Check win condition
  useEffect(() => {
    if (matchedPairs.length === pairs && isPlaying) {
      setGameWon(true);
      setIsPlaying(false);
      soundManager.success();
      
      // Calculate score (lower moves and time = higher score)
      const score = Math.max(1000 - (moves * 10) - time, 100);
      updateHighScore('memoryMatch', score);
    }
  }, [matchedPairs, pairs, isPlaying, moves, time, updateHighScore]);

  // Format time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Stats Display */}
      <div className="flex flex-wrap justify-center gap-4 w-full">
        <div className="glass px-6 py-3 rounded-lg border border-neon-purple/30 flex-1 min-w-[120px]">
          <div className="text-gray-400 text-sm">Time</div>
          <div className="text-2xl font-bold text-neon-purple">{formatTime(time)}</div>
        </div>
        <div className="glass px-6 py-3 rounded-lg border border-neon-blue/30 flex-1 min-w-[120px]">
          <div className="text-gray-400 text-sm">Moves</div>
          <div className="text-2xl font-bold text-neon-blue">{moves}</div>
        </div>
        <div className="glass px-6 py-3 rounded-lg border border-neon-green/30 flex-1 min-w-[120px]">
          <div className="text-gray-400 text-sm">Matched</div>
          <div className="text-2xl font-bold text-neon-green">{matchedPairs.length}/{pairs}</div>
        </div>
        <div className="glass px-6 py-3 rounded-lg border border-neon-pink/30 flex-1 min-w-[120px]">
          <div className="text-gray-400 text-sm">Best Score</div>
          <div className="text-2xl font-bold text-neon-pink">{highScore}</div>
        </div>
      </div>

      {/* Difficulty Selector */}
      {!isPlaying && !gameWon && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex gap-3"
        >
          {['easy', 'medium', 'hard'].map((level) => (
            <motion.button
              key={level}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                soundManager.click();
                setDifficulty(level);
              }}
              className={`
                px-6 py-3 rounded-lg border-2 font-bold transition-all
                ${difficulty === level 
                  ? 'border-neon-purple bg-neon-purple/20 text-neon-purple shadow-neon-purple' 
                  : 'glass border-gray-600 text-gray-400 hover:border-gray-500'
                }
              `}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
              <div className="text-xs mt-1">
                {level === 'easy' ? '6 pairs' : level === 'medium' ? '8 pairs' : '12 pairs'}
              </div>
            </motion.button>
          ))}
        </motion.div>
      )}

      {/* Game Board */}
      {cards.length > 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-2xl"
        >
          <div 
            className="grid gap-3 p-4"
            style={{ 
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`
            }}
          >
            {cards.map((card, index) => {
              const isFlipped = flippedIndices.includes(index);
              const isMatched = matchedPairs.includes(card.emoji);
              
              return (
                <motion.div
                  key={card.id}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: index * 0.03 }}
                  whileHover={{ scale: !isMatched ? 1.05 : 1 }}
                  whileTap={{ scale: !isMatched ? 0.95 : 1 }}
                  onClick={() => handleCardClick(index)}
                  className={`
                    aspect-square rounded-xl border-2 cursor-pointer
                    transition-all duration-300 relative
                    ${isMatched 
                      ? 'border-neon-green bg-neon-green/20 shadow-neon-green' 
                      : isFlipped 
                      ? 'border-neon-blue bg-neon-blue/20 shadow-neon-blue'
                      : 'glass border-purple-600 hover:border-purple-400'
                    }
                  `}
                  style={{
                    transformStyle: 'preserve-3d',
                    transform: isFlipped || isMatched ? 'rotateY(0deg)' : 'rotateY(180deg)'
                  }}
                >
                  {/* Card Front (emoji) */}
                  <div className="absolute inset-0 flex items-center justify-center text-4xl md:text-5xl backface-hidden">
                    {(isFlipped || isMatched) && (
                      <motion.span
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        {card.emoji}
                      </motion.span>
                    )}
                  </div>

                  {/* Card Back */}
                  {!isFlipped && !isMatched && (
                    <div 
                      className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-purple-900 to-purple-700 rounded-xl"
                      style={{ transform: 'rotateY(180deg)' }}
                    >
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        className="text-3xl opacity-50"
                      >
                        ❓
                      </motion.div>
                    </div>
                  )}

                  {/* Matched indicator */}
                  {isMatched && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute top-1 right-1 text-neon-green text-xl"
                    >
                      ✓
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass rounded-xl p-12 border-2 border-neon-purple/30 text-center"
        >
          <div className="text-6xl mb-4">🧠</div>
          <h3 className="text-2xl font-bold text-white mb-2">Memory Match</h3>
          <p className="text-gray-400 mb-6">Choose a difficulty and start playing!</p>
        </motion.div>
      )}

      {/* Win Overlay */}
      <AnimatePresence>
        {gameWon && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
            onClick={() => setGameWon(false)}
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              className="glass rounded-2xl p-8 border-2 border-neon-green shadow-neon-green max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center space-y-4">
                <motion.div
                  animate={{ rotate: [0, 360], scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="text-8xl"
                >
                  🏆
                </motion.div>
                <h2 className="text-4xl font-bold text-neon-green">You Won!</h2>
                <div className="space-y-2">
                  <p className="text-xl text-white">
                    Time: <span className="text-neon-blue font-bold">{formatTime(time)}</span>
                  </p>
                  <p className="text-xl text-white">
                    Moves: <span className="text-neon-purple font-bold">{moves}</span>
                  </p>
                  <p className="text-xl text-white">
                    Score: <span className="text-neon-pink font-bold">
                      {Math.max(1000 - (moves * 10) - time, 100)}
                    </span>
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setGameWon(false);
                    startGame();
                  }}
                  className="w-full mt-4 px-8 py-4 rounded-lg border-2 border-neon-green bg-neon-green/20 font-bold text-neon-green shadow-neon-green transition-all"
                >
                  🔄 Play Again
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Controls */}
      <div className="flex gap-4">
        {!isPlaying && !gameWon && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startGame}
            className="glass px-8 py-4 rounded-lg border-2 border-neon-purple hover:border-neon-purple/50 bg-neon-purple/20 font-bold text-neon-purple shadow-neon-purple transition-all"
          >
            ▶️ Start Game
          </motion.button>
        )}
      </div>

      {/* Instructions */}
      <div className="text-center text-gray-400 text-sm max-w-md space-y-2">
        <p>💡 Click cards to flip them and find matching pairs</p>
        <p>🧠 Challenge your memory and complete in fewer moves!</p>
      </div>
    </div>
  );
};

export default MemoryMatch;
