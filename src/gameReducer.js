import { LEVELS } from './levels';
import { cloneGrid, movePlayer, isLevelComplete } from './gameLogic';

const STORAGE_KEY = 'sokoban_progress';

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : { unlockedLevel: 0 };
  } catch {
    return { unlockedLevel: 0 };
  }
}

function saveProgress(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ unlockedLevel: state.unlockedLevel }));
  } catch {
    // ignore
  }
}

export function getInitialState() {
  const progress = loadProgress();
  return {
    screen: 'menu', // 'menu' | 'game' | 'complete'
    currentLevel: 0,
    grid: cloneGrid(LEVELS[0].grid),
    history: [], // stack of previous grids for undo
    moves: 0,
    unlockedLevel: progress.unlockedLevel,
    won: false,
    appleCount: 0,
    applePickupEvents: 0,
  };
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'GO_MENU':
      return { ...state, screen: 'menu', won: false };

    case 'START_LEVEL': {
      const lvl = action.level;
      return {
        ...state,
        screen: 'game',
        currentLevel: lvl,
        grid: cloneGrid(LEVELS[lvl].grid),
        history: [],
        moves: 0,
        won: false,
      };
    }

    case 'MOVE': {
      if (state.won) return state;
      const { grid: newGrid, moved, applePickedUp } = movePlayer(state.grid, action.dir);
      if (!moved) return state;

      const won = isLevelComplete(newGrid);
      let newUnlocked = state.unlockedLevel;
      if (won && state.currentLevel >= state.unlockedLevel) {
        newUnlocked = Math.min(state.currentLevel + 1, LEVELS.length - 1);
      }

      const nextState = {
        ...state,
        grid: newGrid,
        history: [...state.history, state.grid],
        moves: state.moves + 1,
        won,
        unlockedLevel: newUnlocked,
        appleCount: state.appleCount + (applePickedUp ? 1 : 0),
        applePickupEvents: state.applePickupEvents + (applePickedUp ? 1 : 0),
      };

      if (won) saveProgress(nextState);
      return nextState;
    }

    case 'UNDO': {
      if (state.history.length === 0 || state.won) return state;
      const prev = state.history[state.history.length - 1];
      return {
        ...state,
        grid: prev,
        history: state.history.slice(0, -1),
        moves: Math.max(0, state.moves - 1),
      };
    }

    case 'RESTART': {
      return {
        ...state,
        grid: cloneGrid(LEVELS[state.currentLevel].grid),
        history: [],
        moves: 0,
        won: false,
      };
    }

    case 'NEXT_LEVEL': {
      const next = state.currentLevel + 1;
      if (next >= LEVELS.length) return { ...state, screen: 'menu' };
      return {
        ...state,
        screen: 'game',
        currentLevel: next,
        grid: cloneGrid(LEVELS[next].grid),
        history: [],
        moves: 0,
        won: false,
      };
    }

    case 'SET_APPLE_COUNT':
      return {
        ...state,
        appleCount: Math.max(state.appleCount, Number(action.count) || 0),
      };

    default:
      return state;
  }
}
