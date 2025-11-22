import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import useStore from '../store/useStore';
import soundManager from '../utils/sounds';

/**
 * GameCard Component - Clean Minimal Design
 * Displays individual game with subtle hover effects
 * 
 * @param {Object} props
 * @param {string} props.id - Unique game identifier
 * @param {string} props.title - Game title
 * @param {string} props.description - Short description
 * @param {string} props.icon - Emoji icon
 * @param {string} props.color - Color theme
 * @param {string} props.difficulty - Difficulty level
 */
const GameCard = ({ id, title, description, icon, color, difficulty }) => {
  const { highScores } = useStore();
  const highScore = highScores[id] || 0;

  const colorClasses = {
    pink: 'hover:border-purple-400 dark:hover:border-purple-500',
    blue: 'hover:border-blue-400 dark:hover:border-blue-500',
    green: 'hover:border-emerald-400 dark:hover:border-emerald-500',
    purple: 'hover:border-violet-400 dark:hover:border-violet-500',
    orange: 'hover:border-orange-400 dark:hover:border-orange-500',
  };

  const difficultyColors = {
    Easy: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10',
    Medium: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10',
    Hard: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10',
  };

  const handleClick = () => {
    soundManager.click();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
      className="h-full"
    >
      <Link to={`/game/${id}`} onClick={handleClick}>
        <div className={`
          h-full p-6 rounded-2xl border border-gray-200 dark:border-gray-800
          bg-white dark:bg-gray-900 ${colorClasses[color]}
          transition-all duration-300 hover:shadow-xl hover:shadow-primary-500/5
        `}>
          
          {/* Icon */}
          <div className="text-5xl mb-4">
            {icon}
          </div>

          {/* Title */}
          <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
            {title}
          </h3>

          {/* Description */}
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2 leading-relaxed">
            {description}
          </p>

          {/* Stats */}
          <div className="flex items-center gap-3 mb-4">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${difficultyColors[difficulty]}`}>
              {difficulty}
            </span>
            {highScore > 0 && (
              <span className="text-xs text-gray-500 dark:text-gray-400">
                Best: <span className="font-semibold text-gray-900 dark:text-white">{highScore}</span>
              </span>
            )}
          </div>

          {/* Play Button */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full py-2.5 px-4 rounded-xl bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 text-white font-medium text-center transition-colors"
          >
            Play Now
          </motion.div>
        </div>
      </Link>
    </motion.div>
  );
};

export default GameCard;
