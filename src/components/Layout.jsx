import { motion, AnimatePresence } from 'framer-motion';
import Header from './Header';
import SettingsModal from './SettingsModal';
import useStore from '../store/useStore';
import { useEffect } from 'react';
import soundManager from '../utils/sounds';

/**
 * Layout Component - Clean Minimal Design
 * Main wrapper with clean background and minimal styling
 */
const Layout = ({ children }) => {
  const { isDarkMode, isSettingsOpen, isSoundEnabled } = useStore();

  useEffect(() => {
    // Initialize sound manager
    soundManager.init();
    soundManager.setEnabled(isSoundEnabled);
  }, [isSoundEnabled]);

  useEffect(() => {
    // Apply dark mode class
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  return (
    <div className={`min-h-screen bg-white dark:bg-gray-950 ${isDarkMode ? 'dark' : ''}`}>
      {/* Main Content */}
      <div className="flex flex-col min-h-screen">
        <Header />
        
        <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="border-t border-gray-200 dark:border-gray-800 py-8 mt-auto bg-gray-50 dark:bg-gray-900/50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center space-y-2">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Mini Game Hub · Modern Gaming Experience
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500">
                © 2025 All rights reserved
              </p>
            </div>
          </div>
        </footer>
      </div>

      {/* Settings Modal */}
      <AnimatePresence>
        {isSettingsOpen && <SettingsModal />}
      </AnimatePresence>
    </div>
  );
};

export default Layout;
