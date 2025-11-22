import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import soundManager from '../../utils/sounds';

/**
 * 2048 Game Component
 * Slide tiles to combine matching numbers and reach 2048
 * Controls: Arrow keys or WASD, or swipe on mobile
 */

const GRID_SIZE = 4;

// Tile colors based on value
const getTileColor = (value) => {
  const colors = {
    2: 'from-cyan-500 to-cyan-600',
    4: 'from-blue-500 to-blue-600',
    8: 'from-purple-500 to-purple-600',
    16: 'from-pink-500 to-pink-600',
    32: 'from-red-500 to-red-600',
    64: 'from-orange-500 to-orange-600',
    128: 'from-yellow-500 to-yellow-600',
    256: 'from-lime-500 to-lime-600',
    512: 'from-green-500 to-green-600',
    1024: 'from-emerald-500 to-emerald-600',
    2048: 'from-neon-pink to-neon-purple',
  };
  return colors[value] || 'from-gray-500 to-gray-600';
};

const Game2048 = () => {
  const [grid, setGrid] = useState([]);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [bestTile, setBestTile] = useState(0);

  const { updateHighScore, highScores } = useStore();
  const highScore = highScores.game2048 || 0;

  // Initialize empty grid
  const createEmptyGrid = () => {
    return Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(0));
  };

  // Add random tile (2 or 4)
  const addRandomTile = useCallback((currentGrid) => {
    const emptyCells = [];
    currentGrid.forEach((row, i) => {
      row.forEach((cell, j) => {
        if (cell === 0) emptyCells.push({ i, j });
      });
    });

    if (emptyCells.length === 0) return currentGrid;

    const { i, j } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    const value = Math.random() < 0.9 ? 2 : 4;
    
    const newGrid = currentGrid.map(row => [...row]);
    newGrid[i][j] = value;
    return newGrid;
  }, []);

  // Start game
  const startGame = () => {
    soundManager.click();
    let newGrid = createEmptyGrid();
    newGrid = addRandomTile(newGrid);
    newGrid = addRandomTile(newGrid);
    setGrid(newGrid);
    setScore(0);
    setGameOver(false);
    setGameWon(false);
    setIsPlaying(true);
  };

  // Move tiles in a direction
  const move = useCallback((direction) => {
    if (!isPlaying || gameOver) return;

    let newGrid = grid.map(row => [...row]);
    let moved = false;
    let newScore = score;

    // Rotate grid for easier processing
    const rotateGrid = (g, times) => {
      let result = g;
      for (let i = 0; i < times; i++) {
        result = result[0].map((_, index) => result.map(row => row[index]).reverse());
      }
      return result;
    };

    // Rotate based on direction (always process as moving left)
    let rotations = 0;
    if (direction === 'up') rotations = 1;
    else if (direction === 'right') rotations = 2;
    else if (direction === 'down') rotations = 3;

    newGrid = rotateGrid(newGrid, rotations);

    // Move and merge tiles (left)
    for (let i = 0; i < GRID_SIZE; i++) {
      const row = newGrid[i].filter(cell => cell !== 0);
      const merged = [];
      
      for (let j = 0; j < row.length; j++) {
        if (j < row.length - 1 && row[j] === row[j + 1]) {
          const mergedValue = row[j] * 2;
          merged.push(mergedValue);
          newScore += mergedValue;
          
          // Check for 2048
          if (mergedValue === 2048 && !gameWon) {
            setGameWon(true);
          }
          
          // Track best tile
          if (mergedValue > bestTile) {
            setBestTile(mergedValue);
          }
          
          j++; // Skip next tile as it's merged
          moved = true;
        } else {
          merged.push(row[j]);
        }
      }

      // Pad with zeros
      while (merged.length < GRID_SIZE) {
        merged.push(0);
      }

      // Check if row changed
      if (JSON.stringify(newGrid[i]) !== JSON.stringify(merged)) {
        moved = true;
      }

      newGrid[i] = merged;
    }

    // Rotate back
    newGrid = rotateGrid(newGrid, 4 - rotations);

    if (moved) {
      soundManager.click();
      newGrid = addRandomTile(newGrid);
      setGrid(newGrid);
      setScore(newScore);

      // Check game over
      if (isGridFull(newGrid) && !canMove(newGrid)) {
        setGameOver(true);
        setIsPlaying(false);
        soundManager.gameOver();
        updateHighScore('game2048', newScore);
      }
    }
  }, [grid, score, isPlaying, gameOver, gameWon, bestTile, addRandomTile, updateHighScore]);

  // Check if grid is full
  const isGridFull = (g) => {
    return g.every(row => row.every(cell => cell !== 0));
  };

  // Check if any moves are possible
  const canMove = (g) => {
    // Check horizontal
    for (let i = 0; i < GRID_SIZE; i++) {
      for (let j = 0; j < GRID_SIZE - 1; j++) {
        if (g[i][j] === g[i][j + 1]) return true;
      }
    }
    // Check vertical
    for (let i = 0; i < GRID_SIZE - 1; i++) {
      for (let j = 0; j < GRID_SIZE; j++) {
        if (g[i][j] === g[i + 1][j]) return true;
      }
    }
    return false;
  };

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!isPlaying) return;

      const key = e.key.toLowerCase();
      e.preventDefault();

      if (key === 'arrowup' || key === 'w') move('up');
      else if (key === 'arrowdown' || key === 's') move('down');
      else if (key === 'arrowleft' || key === 'a') move('left');
      else if (key === 'arrowright' || key === 'd') move('right');
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [move, isPlaying]);

  // Touch/swipe support for mobile
  useEffect(() => {
    let touchStartX = 0;
    let touchStartY = 0;

    const handleTouchStart = (e) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const handleTouchEnd = (e) => {
      if (!isPlaying) return;

      const touchEndX = e.changedTouches[0].clientX;
      const touchEndY = e.changedTouches[0].clientY;

      const diffX = touchEndX - touchStartX;
      const diffY = touchEndY - touchStartY;

      if (Math.abs(diffX) > Math.abs(diffY)) {
        // Horizontal swipe
        if (diffX > 50) move('right');
        else if (diffX < -50) move('left');
      } else {
        // Vertical swipe
        if (diffY > 50) move('down');
        else if (diffY < -50) move('up');
      }
    };

    window.addEventListener('touchstart', handleTouchStart);
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [move, isPlaying]);

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Score Display */}
      <div className="flex flex-wrap justify-center gap-4 w-full">
        <div className="glass px-6 py-3 rounded-lg border border-neon-pink/30 flex-1 min-w-[150px]">
          <div className="text-gray-400 text-sm">Score</div>
          <div className="text-2xl font-bold text-neon-pink">{score}</div>
        </div>
        <div className="glass px-6 py-3 rounded-lg border border-neon-blue/30 flex-1 min-w-[150px]">
          <div className="text-gray-400 text-sm">High Score</div>
          <div className="text-2xl font-bold text-neon-blue">{highScore}</div>
        </div>
        <div className="glass px-6 py-3 rounded-lg border border-neon-purple/30 flex-1 min-w-[150px]">
          <div className="text-gray-400 text-sm">Best Tile</div>
          <div className="text-2xl font-bold text-neon-purple">{bestTile || '-'}</div>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative">
        <div className="bg-gray-800 p-4 rounded-2xl border-4 border-neon-pink/30 shadow-neon-pink">
          <div className="grid grid-cols-4 gap-3" style={{ width: '320px', height: '320px' }}>
            {grid.map((row, i) =>
              row.map((cell, j) => (
                <div
                  key={`${i}-${j}`}
                  className="relative bg-gray-700/50 rounded-lg"
                >
                  <AnimatePresence>
                    {cell !== 0 && (
                      <motion.div
                        key={`tile-${cell}-${i}-${j}`}
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 180 }}
                        className={`
                          absolute inset-0 rounded-lg
                          bg-gradient-to-br ${getTileColor(cell)}
                          flex items-center justify-center
                          font-bold text-white shadow-lg
                          ${cell >= 128 ? 'text-2xl' : cell >= 16 ? 'text-3xl' : 'text-4xl'}
                        `}
                      >
                        {cell}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Game Over Overlay */}
        <AnimatePresence>
          {gameOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-2xl flex items-center justify-center"
            >
              <div className="text-center space-y-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="text-6xl"
                >
                  😢
                </motion.div>
                <h3 className="text-3xl font-bold text-red-500">Game Over!</h3>
                <p className="text-xl text-white">Score: {score}</p>
                {score > highScore && (
                  <motion.p
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-neon-pink font-bold"
                  >
                    🎉 New High Score! 🎉
                  </motion.p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Win Overlay */}
        <AnimatePresence>
          {gameWon && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-gradient-to-br from-neon-pink/80 to-neon-purple/80 backdrop-blur-sm rounded-2xl flex items-center justify-center"
            >
              <div className="text-center space-y-4">
                <motion.div
                  animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                  className="text-6xl"
                >
                  🏆
                </motion.div>
                <h3 className="text-3xl font-bold text-white">You reached 2048!</h3>
                <p className="text-lg text-white">Keep going or start a new game</p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setGameWon(false)}
                  className="px-6 py-3 rounded-lg border-2 border-white bg-white/20 font-bold text-white"
                >
                  Continue Playing
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Start Screen */}
        <AnimatePresence>
          {!isPlaying && !gameOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-2xl flex items-center justify-center"
            >
              <div className="text-center space-y-4">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  className="text-6xl"
                >
                  🎯
                </motion.div>
                <h3 className="text-2xl font-bold text-neon-pink">Ready to Play?</h3>
                <p className="text-gray-400">Use arrow keys or swipe</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="flex gap-4">
        {!isPlaying ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startGame}
            className="glass px-8 py-4 rounded-lg border-2 border-neon-pink hover:border-neon-pink/50 bg-neon-pink/20 font-bold text-neon-pink shadow-neon-pink transition-all"
          >
            {gameOver ? '🔄 Play Again' : '▶️ Start Game'}
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startGame}
            className="glass px-8 py-4 rounded-lg border-2 border-gray-500 hover:border-gray-400 bg-gray-500/20 font-bold text-gray-300 transition-all"
          >
            🔄 New Game
          </motion.button>
        )}
      </div>

      {/* Mobile controls */}
      <div className="md:hidden grid grid-cols-3 gap-2 w-48">
        <div />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => move('up')}
          className="glass p-4 rounded-lg border border-neon-pink/30"
        >
          ⬆️
        </motion.button>
        <div />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => move('left')}
          className="glass p-4 rounded-lg border border-neon-pink/30"
        >
          ⬅️
        </motion.button>
        <div />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => move('right')}
          className="glass p-4 rounded-lg border border-neon-pink/30"
        >
          ➡️
        </motion.button>
        <div />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => move('down')}
          className="glass p-4 rounded-lg border border-neon-pink/30"
        >
          ⬇️
        </motion.button>
      </div>

      {/* Instructions */}
      <div className="text-center text-gray-400 text-sm max-w-md space-y-2">
        <p>💡 Use arrow keys or WASD to slide tiles</p>
        <p>🎯 Combine matching numbers to reach 2048!</p>
      </div>
    </div>
  );
};

export default Game2048;
