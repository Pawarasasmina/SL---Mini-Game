/**
 * LocalStorage utility functions for saving/loading game data
 */

const STORAGE_PREFIX = 'mini-game-hub-';

/**
 * Save data to localStorage
 * @param {string} key - Storage key
 * @param {any} value - Value to store (will be JSON stringified)
 */
export const saveToStorage = (key, value) => {
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(STORAGE_PREFIX + key, serialized);
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

/**
 * Load data from localStorage
 * @param {string} key - Storage key
 * @param {any} defaultValue - Default value if key doesn't exist
 * @returns {any} Parsed value or defaultValue
 */
export const loadFromStorage = (key, defaultValue = null) => {
  try {
    const serialized = localStorage.getItem(STORAGE_PREFIX + key);
    if (serialized === null) {
      return defaultValue;
    }
    return JSON.parse(serialized);
  } catch (error) {
    console.error('Error loading from localStorage:', error);
    return defaultValue;
  }
};

/**
 * Remove item from localStorage
 * @param {string} key - Storage key
 */
export const removeFromStorage = (key) => {
  try {
    localStorage.removeItem(STORAGE_PREFIX + key);
    return true;
  } catch (error) {
    console.error('Error removing from localStorage:', error);
    return false;
  }
};

/**
 * Clear all game data from localStorage
 */
export const clearAllStorage = () => {
  try {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
    return true;
  } catch (error) {
    console.error('Error clearing localStorage:', error);
    return false;
  }
};

/**
 * Get high score for a specific game
 * @param {string} gameName - Name of the game
 * @returns {number} High score
 */
export const getHighScore = (gameName) => {
  return loadFromStorage(`highscore-${gameName}`, 0);
};

/**
 * Save high score for a specific game
 * @param {string} gameName - Name of the game
 * @param {number} score - New score
 * @returns {boolean} Whether the score was a new high score
 */
export const saveHighScore = (gameName, score) => {
  const currentHigh = getHighScore(gameName);
  if (score > currentHigh) {
    saveToStorage(`highscore-${gameName}`, score);
    return true;
  }
  return false;
};
