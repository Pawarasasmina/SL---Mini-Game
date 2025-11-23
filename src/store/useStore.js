import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Global application store using Zustand
 * Manages theme, sound settings, and high scores
 * Persists to localStorage automatically
 */
const useStore = create(
  persist(
    (set) => ({
      // Theme state
      isDarkMode: true,
      toggleTheme: () => set((state) => {
        const newMode = !state.isDarkMode;
        // Update HTML class for Tailwind dark mode
        if (newMode) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        return { isDarkMode: newMode };
      }),

      // Sound state
      isSoundEnabled: true,
      toggleSound: () => set((state) => ({ isSoundEnabled: !state.isSoundEnabled })),

      // High scores for all games
      highScores: {
        snake: 0,
        flappyBird: 0,
        reflexTest: 0,
        memoryMatch: 0,
        game2048: 0,
        reactionTime: 0,
        colorBlitz: 0,
        speedTyping: 0,
        aimTrainer: 0,
        brainDice: 0,
        shapeMemory: 0,
        whackAMole: 0,
        fallingBall: 0,
        emojiMatch: 0,
        pathFinder: 0,
      },

      // Update high score for a specific game
      updateHighScore: (game, score) => set((state) => ({
        highScores: {
          ...state.highScores,
          [game]: Math.max(state.highScores[game] || 0, score)
        }
      })),

      // Settings modal state
      isSettingsOpen: false,
      toggleSettings: () => set((state) => ({ isSettingsOpen: !state.isSettingsOpen })),
    }),
    {
      name: 'mini-game-hub-storage', // localStorage key
    }
  )
);

export default useStore;
