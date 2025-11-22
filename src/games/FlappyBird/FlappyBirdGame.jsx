import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import soundManager from '../../utils/sounds';

/**
 * Flappy Bird Game Component
 * Navigate through pipes by tapping/clicking to flap
 * Controls: Space, Click, or Touch
 */

const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;
const BIRD_SIZE = 40;
const PIPE_WIDTH = 60;
const PIPE_GAP = 180;
const GRAVITY = 0.5;
const JUMP_STRENGTH = -10;
const GAME_SPEED = 3;

const FlappyBirdGame = () => {
  const [birdY, setBirdY] = useState(GAME_HEIGHT / 2);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  const { updateHighScore, highScores } = useStore();
  const gameLoopRef = useRef();
  const highScore = highScores.flappyBird || 0;

  // Generate new pipe
  const createPipe = useCallback((x) => {
    const minHeight = 100;
    const maxHeight = GAME_HEIGHT - PIPE_GAP - 100;
    const topHeight = Math.floor(Math.random() * (maxHeight - minHeight) + minHeight);
    return {
      x,
      topHeight,
      bottomY: topHeight + PIPE_GAP,
      passed: false
    };
  }, []);

  // Bird jump
  const jump = useCallback(() => {
    if (!isPlaying || gameOver) return;
    setBirdVelocity(JUMP_STRENGTH);
    soundManager.jump();
  }, [isPlaying, gameOver]);

  // Check collision
  const checkCollision = useCallback((y, currentPipes) => {
    // Ground and ceiling
    if (y <= 0 || y >= GAME_HEIGHT - BIRD_SIZE) {
      return true;
    }

    // Pipes
    const birdX = 100;
    for (const pipe of currentPipes) {
      if (
        birdX + BIRD_SIZE > pipe.x &&
        birdX < pipe.x + PIPE_WIDTH
      ) {
        if (y < pipe.topHeight || y + BIRD_SIZE > pipe.bottomY) {
          return true;
        }
      }
    }
    return false;
  }, []);

  // Game loop
  useEffect(() => {
    if (!isPlaying || gameOver) return;

    gameLoopRef.current = setInterval(() => {
      // Update bird position
      setBirdY(prev => {
        const newY = prev + birdVelocity;
        return newY;
      });

      // Update bird velocity (gravity)
      setBirdVelocity(prev => prev + GRAVITY);

      // Update pipes
      setPipes(prev => {
        let newPipes = prev.map(pipe => ({
          ...pipe,
          x: pipe.x - GAME_SPEED
        }));

        // Remove off-screen pipes
        newPipes = newPipes.filter(pipe => pipe.x > -PIPE_WIDTH);

        // Add new pipe
        if (newPipes.length === 0 || newPipes[newPipes.length - 1].x < GAME_WIDTH - 250) {
          newPipes.push(createPipe(GAME_WIDTH));
        }

        // Check score
        newPipes.forEach(pipe => {
          if (!pipe.passed && pipe.x + PIPE_WIDTH < 100) {
            pipe.passed = true;
            setScore(s => s + 1);
            soundManager.collect();
          }
        });

        return newPipes;
      });
    }, 1000 / 60); // 60 FPS

    return () => clearInterval(gameLoopRef.current);
  }, [isPlaying, gameOver, birdVelocity, createPipe]);

  // Check collision every frame
  useEffect(() => {
    if (!isPlaying || gameOver) return;

    if (checkCollision(birdY, pipes)) {
      setGameOver(true);
      setIsPlaying(false);
      soundManager.gameOver();
      updateHighScore('flappyBird', score);
    }
  }, [birdY, pipes, isPlaying, gameOver, checkCollision, score, updateHighScore]);

  // Handle inputs
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        jump();
      }
    };

    const handleClick = () => jump();

    window.addEventListener('keydown', handleKeyPress);
    window.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      window.removeEventListener('click', handleClick);
    };
  }, [jump]);

  // Start game
  const startGame = () => {
    soundManager.click();
    setBirdY(GAME_HEIGHT / 2);
    setBirdVelocity(0);
    setPipes([createPipe(GAME_WIDTH)]);
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
  };

  // Calculate bird rotation based on velocity
  const birdRotation = Math.min(Math.max(birdVelocity * 3, -30), 90);

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Score Display */}
      <div className="flex flex-wrap justify-center gap-4 w-full">
        <div className="glass px-6 py-3 rounded-lg border border-neon-blue/30 flex-1 min-w-[150px]">
          <div className="text-gray-400 text-sm">Score</div>
          <div className="text-2xl font-bold text-neon-blue">{score}</div>
        </div>
        <div className="glass px-6 py-3 rounded-lg border border-neon-purple/30 flex-1 min-w-[150px]">
          <div className="text-gray-400 text-sm">High Score</div>
          <div className="text-2xl font-bold text-neon-purple">{highScore}</div>
        </div>
      </div>

      {/* Game Board */}
      <div className="relative">
        <div
          className="relative bg-gradient-to-b from-blue-900/50 to-blue-800/50 border-4 border-neon-blue/30 rounded-lg overflow-hidden shadow-neon-blue cursor-pointer"
          style={{
            width: GAME_WIDTH,
            height: GAME_HEIGHT
          }}
          onClick={jump}
        >
          {/* Background clouds */}
          <div className="absolute inset-0">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-20 h-12 bg-white/10 rounded-full blur-sm"
                animate={{
                  x: [-50, GAME_WIDTH + 50]
                }}
                transition={{
                  duration: 10 + i * 2,
                  repeat: Infinity,
                  ease: 'linear'
                }}
                style={{
                  top: 50 + i * 100,
                }}
              />
            ))}
          </div>

          {/* Bird */}
          <motion.div
            className="absolute left-[100px] flex items-center justify-center text-4xl"
            style={{
              top: birdY,
              width: BIRD_SIZE,
              height: BIRD_SIZE,
              rotate: birdRotation
            }}
            animate={{
              scale: [1, 1.1, 1]
            }}
            transition={{
              duration: 0.3,
              repeat: Infinity
            }}
          >
            🐦
          </motion.div>

          {/* Pipes */}
          {pipes.map((pipe, index) => (
            <div key={index}>
              {/* Top Pipe */}
              <motion.div
                className="absolute bg-gradient-to-r from-neon-green to-green-600 border-4 border-green-700 rounded-b-lg"
                style={{
                  left: pipe.x,
                  top: 0,
                  width: PIPE_WIDTH,
                  height: pipe.topHeight,
                  boxShadow: '0 4px 20px rgba(0,255,0,0.3)'
                }}
              />
              {/* Bottom Pipe */}
              <motion.div
                className="absolute bg-gradient-to-r from-neon-green to-green-600 border-4 border-green-700 rounded-t-lg"
                style={{
                  left: pipe.x,
                  top: pipe.bottomY,
                  width: PIPE_WIDTH,
                  height: GAME_HEIGHT - pipe.bottomY,
                  boxShadow: '0 -4px 20px rgba(0,255,0,0.3)'
                }}
              />
            </div>
          ))}

          {/* Ground */}
          <div className="absolute bottom-0 w-full h-12 bg-gradient-to-t from-green-900 to-green-800 border-t-4 border-green-700">
            <motion.div
              className="h-full flex items-center"
              animate={{ x: [0, -50] }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              {[...Array(20)].map((_, i) => (
                <div key={i} className="w-12 h-2 bg-green-600 mx-1" />
              ))}
            </motion.div>
          </div>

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
                    initial={{ scale: 0, rotate: 0 }}
                    animate={{ scale: 1, rotate: 360 }}
                    className="text-6xl"
                  >
                    💥
                  </motion.div>
                  <h3 className="text-3xl font-bold text-red-500">Crashed!</h3>
                  <p className="text-xl text-white">Score: {score}</p>
                  {score > highScore && (
                    <motion.p
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-neon-blue font-bold"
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
                    animate={{ y: [0, -20, 0] }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="text-6xl"
                  >
                    🐦
                  </motion.div>
                  <h3 className="text-2xl font-bold text-neon-blue">Ready to Fly?</h3>
                  <p className="text-gray-400">Click or press Space to flap</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Score display during game */}
          {isPlaying && !gameOver && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-8 left-1/2 transform -translate-x-1/2"
            >
              <div className="text-6xl font-bold text-white drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]">
                {score}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-4">
        {!isPlaying && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={startGame}
            className="glass px-8 py-4 rounded-lg border-2 border-neon-blue hover:border-neon-blue/50 bg-neon-blue/20 font-bold text-neon-blue shadow-neon-blue transition-all"
          >
            {gameOver ? '🔄 Play Again' : '▶️ Start Game'}
          </motion.button>
        )}
      </div>

      {/* Instructions */}
      <div className="text-center text-gray-400 text-sm max-w-md">
        <p>💡 Tap anywhere on the game, press Space, or click to make the bird flap!</p>
        <p className="mt-2">Avoid the pipes and the ground. Each pipe passed = 1 point!</p>
      </div>
    </div>
  );
};

export default FlappyBirdGame;
