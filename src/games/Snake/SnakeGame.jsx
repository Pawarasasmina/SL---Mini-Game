import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import soundManager from '../../utils/sounds';

/**
 * Snake Game Component
 * Classic snake game with food collection, collision detection, and scoring
 * Controls: Arrow keys or WASD
 */

const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 1, y: 0 };
const GAME_SPEED = 150; // ms per move

const SnakeGame = () => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 15, y: 15 });
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  const { updateHighScore, highScores } = useStore();
  const directionRef = useRef(direction);
  const highScore = highScores.snake || 0;

  // Generate random food position
  const generateFood = useCallback((currentSnake) => {
    let newFood;
    do {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE)
      };
    } while (currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }, []);

  // Check collision with walls or self
  const checkCollision = useCallback((head, body) => {
    // Wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true;
    }
    // Self collision
    return body.some(segment => segment.x === head.x && segment.y === head.y);
  }, []);

  // Game loop
  useEffect(() => {
    if (!isPlaying || gameOver) return;

    const gameLoop = setInterval(() => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y
        };

        // Check collision
        if (checkCollision(newHead, prevSnake)) {
          setGameOver(true);
          setIsPlaying(false);
          soundManager.gameOver();
          updateHighScore('snake', score);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check if food is eaten
        if (newHead.x === food.x && newHead.y === food.y) {
          soundManager.collect();
          setScore(prev => prev + 10);
          setFood(generateFood(newSnake));
          return newSnake; // Snake grows
        }

        // Remove tail if no food eaten
        newSnake.pop();
        return newSnake;
      });
    }, GAME_SPEED);

    return () => clearInterval(gameLoop);
  }, [isPlaying, gameOver, food, generateFood, checkCollision, score, updateHighScore]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!isPlaying) return;

      const key = e.key.toLowerCase();
      const newDirection = { ...directionRef.current };

      // Prevent reverse direction
      if ((key === 'arrowup' || key === 'w') && directionRef.current.y === 0) {
        newDirection.x = 0;
        newDirection.y = -1;
      } else if ((key === 'arrowdown' || key === 's') && directionRef.current.y === 0) {
        newDirection.x = 0;
        newDirection.y = 1;
      } else if ((key === 'arrowleft' || key === 'a') && directionRef.current.x === 0) {
        newDirection.x = -1;
        newDirection.y = 0;
      } else if ((key === 'arrowright' || key === 'd') && directionRef.current.x === 0) {
        newDirection.x = 1;
        newDirection.y = 0;
      }

      if (newDirection.x !== directionRef.current.x || newDirection.y !== directionRef.current.y) {
        directionRef.current = newDirection;
        setDirection(newDirection);
        soundManager.click();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [isPlaying]);

  // Start game
  const startGame = () => {
    soundManager.click();
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
  };

  // Pause game
  const togglePause = () => {
    soundManager.click();
    setIsPlaying(!isPlaying);
  };

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Score Display */}
      <div className="flex flex-wrap justify-center gap-4 w-full">
        <div className="px-6 py-3 rounded-lg border border-green-500/30 bg-white dark:bg-gray-900 flex-1 min-w-[150px]">
          <div className="text-gray-500 dark:text-gray-400 text-sm">Score</div>
          <div className="text-2xl font-bold text-green-500">{score}</div>
        </div>
        <div className="px-6 py-3 rounded-lg border border-primary/30 bg-white dark:bg-gray-900 flex-1 min-w-[150px]">
          <div className="text-gray-500 dark:text-gray-400 text-sm">High Score</div>
          <div className="text-2xl font-bold text-primary">{highScore}</div>
        </div>
        <div className="px-6 py-3 rounded-lg border border-accent/30 bg-white dark:bg-gray-900 flex-1 min-w-[150px]">
          <div className="text-gray-500 dark:text-gray-400 text-sm">Length</div>
          <div className="text-2xl font-bold text-accent">{snake.length}</div>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative">
        <div
          className="relative bg-gray-100 dark:bg-gray-900 border-4 border-green-500/30 rounded-lg overflow-hidden"
          style={{
            width: GRID_SIZE * CELL_SIZE,
            height: GRID_SIZE * CELL_SIZE
          }}
        >
          {/* Grid lines */}
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(34, 197, 94, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(34, 197, 94, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`
          }} />

          {/* Snake */}
          {snake.map((segment, index) => (
            <motion.div
              key={`snake-${index}`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`absolute rounded-sm ${
                index === 0 
                  ? 'bg-gradient-to-br from-green-500 to-green-600 shadow-lg shadow-green-500/50' 
                  : 'bg-green-500'
              }`}
              style={{
                left: segment.x * CELL_SIZE + 2,
                top: segment.y * CELL_SIZE + 2,
                width: CELL_SIZE - 4,
                height: CELL_SIZE - 4
              }}
            >
              {index === 0 && (
                <div className="w-full h-full flex items-center justify-center text-xs">
                  {direction.x === 1 ? '→' : direction.x === -1 ? '←' : direction.y === 1 ? '↓' : '↑'}
                </div>
              )}
            </motion.div>
          ))}

          {/* Food */}
          <motion.div
            key={`food-${food.x}-${food.y}`}
            initial={{ scale: 0, rotate: 0 }}
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 180, 360]
            }}
            transition={{ 
              scale: { duration: 0.5, repeat: Infinity },
              rotate: { duration: 2, repeat: Infinity, ease: 'linear' }
            }}
            className="absolute bg-gradient-to-br from-red-500 to-orange-500 rounded-full shadow-lg"
            style={{
              left: food.x * CELL_SIZE + 2,
              top: food.y * CELL_SIZE + 2,
              width: CELL_SIZE - 4,
              height: CELL_SIZE - 4,
              boxShadow: '0 0 20px rgba(255,0,0,0.5)'
            }}
          />

          {/* Game Over Overlay */}
          <AnimatePresence>
            {gameOver && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center"
              >
                <div className="text-center space-y-4">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-6xl"
                  >
                    💀
                  </motion.div>
                  <h3 className="text-3xl font-bold text-red-500">Game Over!</h3>
                  <p className="text-xl text-white">Score: {score}</p>
                  {score > highScore && (
                    <motion.p
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-green-500 font-bold"
                    >
                      🎉 New High Score! 🎉
                    </motion.p>
                  )}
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
                className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center"
              >
                <div className="text-center space-y-4">
                  <motion.div
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="text-6xl"
                  >
                    🐍
                  </motion.div>
                  <h3 className="text-2xl font-bold text-green-500">Ready to Play?</h3>
                  <p className="text-gray-400">Use arrow keys or WASD</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-4">
        {!isPlaying ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startGame}
            className="px-8 py-4 rounded-lg border-2 border-green-500 hover:border-green-600 bg-green-500/10 hover:bg-green-500/20 font-bold text-green-500 transition-all"
          >
            {gameOver ? '🔄 Play Again' : '▶️ Start Game'}
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={togglePause}
            className="px-8 py-4 rounded-lg border-2 border-primary hover:border-primary/80 bg-primary/10 hover:bg-primary/20 font-bold text-primary transition-all"
          >
            ⏸️ Pause
          </motion.button>
        )}
      </div>

      {/* Mobile touch controls (optional enhancement) */}
      <div className="md:hidden grid grid-cols-3 gap-2 w-48">
        <div />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            if (directionRef.current.y === 0) {
              directionRef.current = { x: 0, y: -1 };
              setDirection({ x: 0, y: -1 });
            }
          }}
          className="p-4 rounded-lg border border-green-500/30 bg-white dark:bg-gray-900"
        >
          ⬆️
        </motion.button>
        <div />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            if (directionRef.current.x === 0) {
              directionRef.current = { x: -1, y: 0 };
              setDirection({ x: -1, y: 0 });
            }
          }}
          className="p-4 rounded-lg border border-green-500/30 bg-white dark:bg-gray-900"
        >
          ⬅️
        </motion.button>
        <div />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            if (directionRef.current.x === 0) {
              directionRef.current = { x: 1, y: 0 };
              setDirection({ x: 1, y: 0 });
            }
          }}
          className="p-4 rounded-lg border border-green-500/30 bg-white dark:bg-gray-900"
        >
          ➡️
        </motion.button>
        <div />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            if (directionRef.current.y === 0) {
              directionRef.current = { x: 0, y: 1 };
              setDirection({ x: 0, y: 1 });
            }
          }}
          className="p-4 rounded-lg border border-green-500/30 bg-white dark:bg-gray-900"
        >
          ⬇️
        </motion.button>
      </div>
    </div>
  );
};

export default SnakeGame;
