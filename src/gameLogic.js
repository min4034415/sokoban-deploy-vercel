import { TILE } from './levels';

// Deep clone a 2D grid
export function cloneGrid(grid) {
  return grid.map(row => [...row]);
}

// Find player position in grid
export function findPlayer(grid) {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === TILE.PLAYER || grid[r][c] === TILE.PLAYER_ON_GOAL) {
        return { r, c };
      }
    }
  }
  return null;
}

// Check if all boxes are on goals
export function isLevelComplete(grid) {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === TILE.BOX) return false; // box not on goal
    }
  }
  // Also ensure there's at least one box_on_goal (not an empty level)
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === TILE.BOX_ON_GOAL) return true;
    }
  }
  return false;
}

// direction: { dr, dc }
// Returns { grid, moved, applePickedUp }
export function movePlayer(grid, dir) {
  const player = findPlayer(grid);
  if (!player) return { grid, moved: false, applePickedUp: false };

  const { r, c } = player;
  const nr = r + dir.dr;
  const nc = c + dir.dc;

  if (nr < 0 || nr >= grid.length || nc < 0 || nc >= grid[0].length) {
    return { grid, moved: false, applePickedUp: false };
  }

  const target = grid[nr][nc];
  const newGrid = cloneGrid(grid);

  // Helper: vacate player's current cell
  // 10% chance to drop an apple on the cell the player just left
  // (only on FLOOR tiles, not on goals)
  const vacatePlayer = () => {
    const wasOnGoal = grid[r][c] === TILE.PLAYER_ON_GOAL;
    if (wasOnGoal) {
      newGrid[r][c] = TILE.GOAL;
    } else {
      // 10% chance to drop an apple
      const dropApple = Math.random() < 0.1;
      newGrid[r][c] = dropApple ? TILE.APPLE : TILE.FLOOR;
    }
  };

  // Helper: place player in cell
  const placePlayer = (row, col, current) => {
    newGrid[row][col] = current === TILE.GOAL || current === TILE.BOX_ON_GOAL
      ? TILE.PLAYER_ON_GOAL
      : TILE.PLAYER;
  };

  if (target === TILE.FLOOR || target === TILE.GOAL) {
    vacatePlayer();
    placePlayer(nr, nc, target);
    return { grid: newGrid, moved: true, applePickedUp: false };
  }

  // Apple pickup: player walks onto apple tile
  if (target === TILE.APPLE) {
    vacatePlayer();
    newGrid[nr][nc] = TILE.PLAYER; // apples are on floor tiles only
    return { grid: newGrid, moved: true, applePickedUp: true };
  }

  if (target === TILE.BOX || target === TILE.BOX_ON_GOAL) {
    const br = nr + dir.dr;
    const bc = nc + dir.dc;

    if (br < 0 || br >= grid.length || bc < 0 || bc >= grid[0].length) {
      return { grid, moved: false, applePickedUp: false };
    }

    const behind = grid[br][bc];
    if (behind === TILE.WALL || behind === TILE.BOX || behind === TILE.BOX_ON_GOAL) {
      return { grid, moved: false, applePickedUp: false };
    }

    // Move box (can't push box onto an apple)
    if (behind === TILE.APPLE) {
      return { grid, moved: false, applePickedUp: false };
    }

    newGrid[br][bc] = behind === TILE.GOAL ? TILE.BOX_ON_GOAL : TILE.BOX;
    vacatePlayer();
    placePlayer(nr, nc, target);
    return { grid: newGrid, moved: true, applePickedUp: false };
  }

  return { grid, moved: false, applePickedUp: false };
}
