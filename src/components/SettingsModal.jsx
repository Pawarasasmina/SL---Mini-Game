import { motion } from 'framer-motion';
import useStore from '../store/useStore';
import { clearAllStorage } from '../utils/storage';
import soundManager from '../utils/sounds';

/**
 * Settings Modal Component
 * Displays settings for sound, theme, and data management
 */
const SettingsModal = () => {
  const { 
    isSettingsOpen, 
    toggleSettings, 
    isSoundEnabled, 
    toggleSound,
    isDarkMode,
    toggleTheme,
    highScores 
  } = useStore();

  const handleClose = () => {
    soundManager.click();
    toggleSettings();
  };

  const handleSoundToggle = () => {
    toggleSound();
    soundManager.click();
  };

  const handleThemeToggle = () => {
    soundManager.click();
    toggleTheme();
  };

  const handleClearData = () => {
    if (window.confirm('Are you sure you want to clear all high scores? This cannot be undone.')) {
      clearAllStorage();
      soundManager.success();
      window.location.reload();
    }
  };

  const totalScore = Object.values(highScores).reduce((sum, score) => sum + score, 0);

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      >
        {/* Modal */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white dark:bg-gray-900 rounded-2xl p-6 md:p-8 max-w-md w-full border border-gray-200 dark:border-gray-800 shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Settings
            </h2>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleClose}
              className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.button>
          </div>

          {/* Settings Content */}
          <div className="space-y-4">
            {/* Sound Setting */}
            <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isSoundEnabled ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
                    )}
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Sound Effects</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Toggle game sounds</p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleSoundToggle}
                className={`
                  w-14 h-8 rounded-full transition-colors relative
                  ${isSoundEnabled ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}
                `}
              >
                <motion.div
                  animate={{ x: isSoundEnabled ? 24 : 0 }}
                  className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-lg"
                />
              </motion.button>
            </div>

            {/* Theme Setting */}
            <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <svg className="w-5 h-5 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    {isDarkMode ? (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    ) : (
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    )}
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">Theme</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{isDarkMode ? 'Dark' : 'Light'} mode</p>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={handleThemeToggle}
                className={`
                  w-14 h-8 rounded-full transition-colors relative
                  ${isDarkMode ? 'bg-accent' : 'bg-gray-300'}
                `}
              >
                <motion.div
                  animate={{ x: isDarkMode ? 24 : 0 }}
                  className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow-lg"
                />
              </motion.button>
            </div>

            {/* Stats */}
            <div className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gradient-to-br from-primary/5 to-accent/5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center space-x-2">
                <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span>Your Stats</span>
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Total Score:</span>
                  <span className="text-primary font-bold">{totalScore}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Games Played:</span>
                  <span className="text-accent font-bold">
                    {Object.values(highScores).filter(score => score > 0).length}
                  </span>
                </div>
              </div>
            </div>

            {/* Clear Data */}
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleClearData}
              className="w-full p-4 rounded-xl border-2 border-red-200 dark:border-red-900/50 hover:border-red-300 dark:hover:border-red-800 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50 transition-all text-red-600 dark:text-red-400 font-semibold flex items-center justify-center space-x-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              <span>Clear All Data</span>
            </motion.button>
          </div>

          {/* Version */}
          <p className="text-center text-gray-500 text-xs mt-6">
            Mini Game Hub v1.0.0
          </p>
        </motion.div>
      </motion.div>
    </>
  );
};

export default SettingsModal;
