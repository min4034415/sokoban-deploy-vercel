import { TILE } from '../levels';

const EMOJIS = {
  [TILE.FLOOR]: null,
  [TILE.WALL]: null,
  [TILE.BOX]: '🪨',
  [TILE.GOAL]: '💎',
  [TILE.BOX_ON_GOAL]: '✨',
  [TILE.PLAYER]: '🧑‍🦯',
  [TILE.PLAYER_ON_GOAL]: '🧑‍🦯',
  [TILE.APPLE]: '🍎',
};

export default function Tile({ type, isLatestMove }) {
  const tileClass = getTileClass(type);
  const emoji = EMOJIS[type];

  return (
    <div className={`tile ${tileClass} ${isLatestMove ? 'tile--pulse' : ''}`}>
      {emoji && <span className="tile-icon">{emoji}</span>}
    </div>
  );
}

function getTileClass(type) {
  switch (type) {
    case TILE.WALL: return 'tile-wall';
    case TILE.FLOOR: return 'tile-floor';
    case TILE.BOX: return 'tile-box';
    case TILE.GOAL: return 'tile-goal';
    case TILE.BOX_ON_GOAL: return 'tile-box-on-goal';
    case TILE.PLAYER: return 'tile-player';
    case TILE.PLAYER_ON_GOAL: return 'tile-player tile-floor';
    case TILE.APPLE: return 'tile-apple';
    default: return '';
  }
}
