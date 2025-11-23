import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { saveHighScore, getHighScore } from '../../utils/storage';
import soundManager from '../../utils/sounds';

/**
 * Falling Ball Dodge Game
 * Control a ball and dodge falling obstacles
 */
const FallingBallGame = () => {
  const [gameState, setGameState] = useState('idle');
  const [playerX, setPlayerX] = useState(50); // percentage
  const [obstacles, setObstacles] = useState([]);
  const [score, setScore] = useState(0);
  const [gameSpeed, setGameSpeed] = useState(1);
  
  const { isSoundEnabled } = useStore();
  const gameLoopRef = useRef(null);
  const keysPressed = useRef(new Set());
  const highScore = getHighScore('fallingBall');

  const PLAYER_SIZE = 40;
  const OBSTACLE_SIZE = 30;
  const MOVE_SPEED = 3;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'a', 'd', 'A', 'D'].includes(e.key)) {
        e.preventDefault();
        keysPressed.current.add(e.key.toLowerCase());
      }
    };

    const handleKeyUp = (e) => {
      keysPressed.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, []);

  const startGame = useCallback(() => {
    setGameState('playing');
    setPlayerX(50);
    setObstacles([]);
    setScore(0);
    setGameSpeed(1);
    gameLoop();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const gameLoop = () => {
    let lastTime = Date.now();
    let obstacleSpawnTimer = 0;
    let scoreTimer = 0;
    let speedIncreaseTimer = 0;
    let currentSpeed = 1;
    let isPlaying = true;

    const loop = () => {
      if (!isPlaying) return;
      
      const now = Date.now();
      const deltaTime = (now - lastTime) / 16; // Normalize to 60fps
      lastTime = now;

      // Move player
      setPlayerX(prev => {
        let newX = prev;
        if (keysPressed.current.has('arrowleft') || keysPressed.current.has('a')) {
          newX = Math.max(5, prev - MOVE_SPEED * deltaTime);
        }
        if (keysPressed.current.has('arrowright') || keysPressed.current.has('d')) {
          newX = Math.min(95, prev + MOVE_SPEED * deltaTime);
        }
        return newX;
      });

      // Spawn obstacles
      obstacleSpawnTimer += deltaTime;
      if (obstacleSpawnTimer > 30 / currentSpeed) {
        obstacleSpawnTimer = 0;
        setObstacles(prev => [...prev, {
          id: Date.now() + Math.random(),
          x: Math.random() * 90 + 5,
          y: -10,
        }]);
      }

      // Move obstacles
      setObstacles(prev => prev.map(obs => ({
        ...obs,
        y: obs.y + (2 * currentSpeed * deltaTime),
      })).filter(obs => obs.y < 110));

      // Increase score
      scoreTimer += deltaTime;
      if (scoreTimer > 10) {
        scoreTimer = 0;
        setScore(prev => prev + 1);
      }

      // Increase difficulty
      speedIncreaseTimer += deltaTime;
      if (speedIncreaseTimer > 300) { // Every 5 seconds
        speedIncreaseTimer = 0;
        currentSpeed = Math.min(currentSpeed + 0.2, 3);
        setGameSpeed(currentSpeed);
      }

      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);
    
    return () => {
      isPlaying = false;
    };
  };

  const endGame = () => {
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    setGameState('finished');
    
    if (score > (highScore || 0)) {
      saveHighScore('fallingBall', score);
      if (isSoundEnabled) soundManager.success();
    } else {
      if (isSoundEnabled) soundManager.error();
    }
  };

  // Collision detection
  useEffect(() => {
    if (gameState === 'playing') {
      obstacles.forEach(obs => {
        const distance = Math.sqrt(
          Math.pow((obs.x - playerX), 2) + 
          Math.pow((obs.y - 90), 2)
        );
        if (distance < (PLAYER_SIZE + OBSTACLE_SIZE) / 3) {
          endGame();
        }
      });
    }
  }, [obstacles, playerX, gameState]);

  useEffect(() => {
    if (gameState !== 'playing' && gameLoopRef.current) {
      cancelAnimationFrame(gameLoopRef.current);
    }
  }, [gameState]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Stats */}
      {gameState === 'playing' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-primary">{score}</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Score</div>
          </div>
          <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="text-3xl font-bold text-orange-600">{gameSpeed.toFixed(1)}x</div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Speed</div>
          </div>
        </div>
      )}

      {/* Game Area */}
      <div className="relative rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-gradient-to-b from-sky-200 to-sky-100 dark:from-gray-900 dark:to-gray-800 overflow-hidden">
        <AnimatePresence mode="wait">
          {gameState === 'idle' && (
            <motion.div
              key="idle"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="h-[600px] flex flex-col items-center justify-center space-y-6 p-8"
            >
              <h2 className="text-4xl font-bold text-gray-900 dark:text-white">
                ⚽ Falling Ball Dodge
              </h2>
              <p className="text-gray-600 dark:text-gray-400 max-w-md text-center">
                Use Arrow Keys or A/D to dodge falling obstacles. Survive as long as you can!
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

          {gameState === 'playing' && (
            <motion.div
              key="playing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative h-[600px]"
            >
              {/* Player */}
              <motion.div
                className="absolute bottom-[5%] w-10 h-10 rounded-full bg-primary shadow-lg border-4 border-white"
                style={{ left: `${playerX}%`, transform: 'translateX(-50%)' }}
              />

              {/* Obstacles */}
              {obstacles.map(obs => (
                <motion.div
                  key={obs.id}
                  className="absolute w-8 h-8 rounded-lg bg-red-500 shadow-lg"
                  style={{ 
                    left: `${obs.x}%`, 
                    top: `${obs.y}%`,
                    transform: 'translate(-50%, -50%)'
                  }}
                />
              ))}
            </motion.div>
          )}

          {gameState === 'finished' && (
            <motion.div
              key="finished"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="h-[600px] flex flex-col items-center justify-center space-y-6 p-8"
            >
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">Game Over!</h2>
              <div className="text-center space-y-2">
                <div className="text-6xl font-bold text-primary">{score}</div>
                <div className="text-gray-600 dark:text-gray-400 text-xl">Final Score</div>
                {score > (highScore || 0) && (
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-2xl text-accent font-bold">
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

      <div className="text-center text-gray-600 dark:text-gray-400 text-sm">
        <p>⬅️➡️ Use Arrow Keys or A/D to move • Dodge the red obstacles!</p>
      </div>
    </div>
  );
};

export default FallingBallGame;
