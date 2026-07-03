import Tile from './Tile';

export default function GameBoard({ grid }) {
  const cols = grid[0]?.length ?? 7;

  return (
    <div
      className="game-board"
      style={{ '--cols': cols }}
    >
      {grid.map((row, r) =>
        row.map((cell, c) => (
          <Tile key={`${r}-${c}`} type={cell} />
        ))
      )}
    </div>
  );
}
