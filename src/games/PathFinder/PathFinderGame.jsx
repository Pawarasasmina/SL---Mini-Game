import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useStore from '../../store/useStore';
import { saveHighScore, getHighScore } from '../../utils/storage';
import soundManager from '../../utils/sounds';

/**
 * Path Finder Maze Game
 * Draw a path from start to end without touching walls
 */
const PathFinderGame = () => {
  const [gameState, setGameState] = useState('idle'); // idle, drawing, won, lost
  const [isDrawing, setIsDrawing] = useState(false);
  const [path, setPath] = useState([]);
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [touchedWall, setTouchedWall] = useState(false);
  
  const canvasRef = useRef(null);
  const { isSoundEnabled } = useStore();
  const highScore = getHighScore('pathFinder');

  const mazes = [
    // Level 1 - Easy (2 walls)
    { width: 400, height: 300, walls: [
      { x: 0, y: 100, width: 250, height: 20 },
      { x: 150, y: 180, width: 250, height: 20 },
    ]},
    // Level 2 - Easy-Medium (3 walls)
    { width: 400, height: 300, walls: [
      { x: 0, y: 80, width: 300, height: 20 },
      { x: 100, y: 150, width: 300, height: 20 },
      { x: 0, y: 220, width: 300, height: 20 },
    ]},
    // Level 3 - Medium (4 walls)
    { width: 400, height: 300, walls: [
      { x: 0, y: 60, width: 250, height: 15 },
      { x: 150, y: 120, width: 250, height: 15 },
      { x: 0, y: 180, width: 250, height: 15 },
      { x: 150, y: 240, width: 250, height: 15 },
    ]},
    // Level 4 - Medium-Hard (Zigzag pattern)
    { width: 400, height: 300, walls: [
      { x: 0, y: 50, width: 280, height: 15 },
      { x: 120, y: 110, width: 280, height: 15 },
      { x: 0, y: 170, width: 280, height: 15 },
      { x: 120, y: 230, width: 280, height: 15 },
    ]},
    // Level 5 - Hard (Narrow passages)
    { width: 400, height: 300, walls: [
      { x: 100, y: 0, width: 20, height: 150 },
      { x: 200, y: 100, width: 20, height: 200 },
      { x: 280, y: 0, width: 20, height: 180 },
      { x: 0, y: 140, width: 180, height: 20 },
    ]},
    // Level 6 - Hard (Box maze)
    { width: 400, height: 300, walls: [
      { x: 80, y: 60, width: 240, height: 15 },
      { x: 80, y: 60, width: 15, height: 180 },
      { x: 80, y: 225, width: 240, height: 15 },
      { x: 305, y: 60, width: 15, height: 180 },
      { x: 150, y: 120, width: 100, height: 15 },
    ]},
    // Level 7 - Very Hard (Spiral)
    { width: 400, height: 300, walls: [
      { x: 40, y: 40, width: 320, height: 15 },
      { x: 40, y: 40, width: 15, height: 220 },
      { x: 345, y: 40, width: 15, height: 220 },
      { x: 40, y: 245, width: 320, height: 15 },
      { x: 90, y: 90, width: 220, height: 15 },
      { x: 90, y: 90, width: 15, height: 120 },
    ]},
    // Level 8 - Very Hard (Diamond)
    { width: 400, height: 300, walls: [
      { x: 180, y: 20, width: 40, height: 15 },
      { x: 120, y: 70, width: 40, height: 15 },
      { x: 240, y: 70, width: 40, height: 15 },
      { x: 60, y: 130, width: 40, height: 15 },
      { x: 300, y: 130, width: 40, height: 15 },
      { x: 120, y: 190, width: 40, height: 15 },
      { x: 240, y: 190, width: 40, height: 15 },
      { x: 180, y: 250, width: 40, height: 15 },
    ]},
    // Level 9 - Expert (Tight corners)
    { width: 400, height: 300, walls: [
      { x: 0, y: 50, width: 200, height: 15 },
      { x: 185, y: 50, width: 15, height: 100 },
      { x: 100, y: 135, width: 100, height: 15 },
      { x: 100, y: 80, width: 15, height: 70 },
      { x: 200, y: 150, width: 200, height: 15 },
      { x: 200, y: 150, width: 15, height: 100 },
      { x: 100, y: 235, width: 115, height: 15 },
    ]},
    // Level 10 - Master (Complex maze)
    { width: 400, height: 300, walls: [
      { x: 60, y: 40, width: 15, height: 100 },
      { x: 60, y: 40, width: 140, height: 15 },
      { x: 185, y: 40, width: 15, height: 80 },
      { x: 130, y: 105, width: 70, height: 15 },
      { x: 250, y: 60, width: 15, height: 120 },
      { x: 250, y: 165, width: 90, height: 15 },
      { x: 60, y: 180, width: 140, height: 15 },
      { x: 60, y: 180, width: 15, height: 80 },
      { x: 150, y: 220, width: 15, height: 40 },
      { x: 150, y: 220, width: 140, height: 15 },
    ]},
  ];

  const currentMaze = mazes[Math.min(level - 1, mazes.length - 1)];

  // Draw canvas function
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, currentMaze.width, currentMaze.height);

    // Draw background
    ctx.fillStyle = '#f9fafb';
    ctx.fillRect(0, 0, currentMaze.width, currentMaze.height);

    // Draw start (green circle)
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(30, 30, 20, 0, Math.PI * 2);
    ctx.fill();

    // Draw end (red circle)
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(currentMaze.width - 30, currentMaze.height - 30, 20, 0, Math.PI * 2);
    ctx.fill();

    // Draw walls
    ctx.fillStyle = '#374151';
    currentMaze.walls.forEach(wall => {
      ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    });

    // Draw path if drawing
    if (gameState === 'drawing' && path.length >= 2) {
      ctx.strokeStyle = touchedWall ? '#ef4444' : '#0ea5e9';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowBlur = 10;
      ctx.shadowColor = touchedWall ? '#ef4444' : '#0ea5e9';

      ctx.beginPath();
      ctx.moveTo(path[0].x, path[0].y);
      path.forEach(point => {
        ctx.lineTo(point.x, point.y);
      });
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }, [path, gameState, level, touchedWall, currentMaze]);

  const getMousePos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const getTouchPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    return {
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    };
  };

  const isPointInWall = (x, y) => {
    return currentMaze.walls.some(wall =>
      x >= wall.x && x <= wall.x + wall.width &&
      y >= wall.y && y <= wall.y + wall.height
    );
  };

  const isNearEnd = (x, y) => {
    const distance = Math.sqrt(
      Math.pow(x - (currentMaze.width - 30), 2) +
      Math.pow(y - (currentMaze.height - 30), 2)
    );
    return distance < 25;
  };

  const handleStart = (pos) => {
    const distance = Math.sqrt(Math.pow(pos.x - 30, 2) + Math.pow(pos.y - 30, 2));
    if (distance < 25) {
      setIsDrawing(true);
      setPath([pos]);
      setTouchedWall(false);
      setGameState('drawing');
    }
  };

  const handleMove = (pos) => {
    if (!isDrawing) return;

    setPath(prev => [...prev, pos]);

    if (isPointInWall(pos.x, pos.y) && !touchedWall) {
      setTouchedWall(true);
      if (isSoundEnabled) soundManager.error();
    }
  };

  const handleEnd = (pos) => {
    if (!isDrawing) return;

    setIsDrawing(false);

    if (touchedWall) {
      // Failed
      setGameState('lost');
      if (isSoundEnabled) soundManager.error();
      setTimeout(() => {
        setGameState('idle');
        setPath([]);
        setTouchedWall(false);
      }, 2000);
    } else if (isNearEnd(pos.x, pos.y)) {
      // Won!
      setGameState('won');
      const points = level * 50;
      setScore(prev => prev + points);
      if (isSoundEnabled) soundManager.success();
      
      setTimeout(() => {
        if (level < mazes.length) {
          setLevel(prev => prev + 1);
          setGameState('idle');
          setPath([]);
        } else {
          // Game complete
          if (score + points > (highScore || 0)) {
            saveHighScore('pathFinder', score + points);
          }
        }
      }, 2000);
    } else {
      // Didn't reach end
      setGameState('lost');
      if (isSoundEnabled) soundManager.error();
      setTimeout(() => {
        setGameState('idle');
        setPath([]);
        setTouchedWall(false);
      }, 2000);
    }
  };

  const reset = () => {
    setLevel(1);
    setScore(0);
    setGameState('idle');
    setPath([]);
    setTouchedWall(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="text-3xl font-bold text-primary">{level}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Level</div>
        </div>
        <div className="text-center p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="text-3xl font-bold text-accent">{score}</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Score</div>
        </div>
      </div>

      {/* Game Area */}
      <div className="relative rounded-2xl border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-8">
        <AnimatePresence mode="wait">
          {level > mazes.length && (
            <motion.div
              key="complete"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-6 py-16"
            >
              <h2 className="text-5xl font-bold text-gray-900 dark:text-white">
                🎉 All Levels Complete!
              </h2>
              <div className="text-6xl font-bold text-primary">{score}</div>
              <div className="text-gray-600 dark:text-gray-400 text-xl">Final Score</div>
              {score > (highScore || 0) && (
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-2xl text-accent font-bold">
                  🏆 New High Score!
                </motion.div>
              )}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={reset}
                className="px-12 py-4 bg-primary hover:bg-primary/90 text-white rounded-xl font-bold text-xl transition-colors"
              >
                Play Again
              </motion.button>
            </motion.div>
          )}

          {level <= mazes.length && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                  Level {level}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {gameState === 'idle' && 'Click the green circle and drag to the red circle'}
                  {gameState === 'drawing' && 'Keep drawing... avoid the walls!'}
                  {gameState === 'won' && '✓ Perfect! Next level...'}
                  {gameState === 'lost' && '✗ Touched a wall or didn\'t reach end!'}
                </p>
              </div>

              <div className="flex justify-center">
                <canvas
                  ref={canvasRef}
                  width={currentMaze.width}
                  height={currentMaze.height}
                  className="border-2 border-gray-300 dark:border-gray-700 rounded-xl cursor-crosshair touch-none"
                  onMouseDown={(e) => handleStart(getMousePos(e))}
                  onMouseMove={(e) => isDrawing && handleMove(getMousePos(e))}
                  onMouseUp={(e) => handleEnd(getMousePos(e))}
                  onTouchStart={(e) => {
                    e.preventDefault();
                    handleStart(getTouchPos(e));
                  }}
                  onTouchMove={(e) => {
                    e.preventDefault();
                    isDrawing && handleMove(getTouchPos(e));
                  }}
                  onTouchEnd={(e) => {
                    e.preventDefault();
                    if (path.length > 0) {
                      handleEnd(path[path.length - 1]);
                    }
                  }}
                />
              </div>

              {gameState === 'idle' && (
                <div className="flex justify-center">
                  <button
                    onClick={reset}
                    className="px-6 py-2 border-2 border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-semibold transition-colors"
                  >
                    Restart Game
                  </button>
                </div>
              )}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Instructions */}
      <div className="text-center text-gray-600 dark:text-gray-400 text-sm space-y-2">
        <p>🟢 Start from green circle → 🔴 Draw to red circle</p>
        <p>⚠️ Don't touch the dark walls or you'll fail!</p>
      </div>
    </div>
  );
};

export default PathFinderGame;
