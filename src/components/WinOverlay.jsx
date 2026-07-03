import { LEVELS } from '../levels';

export default function WinOverlay({ currentLevel, moves, onNext, onRestart, onMenu }) {
  const isLast = currentLevel === LEVELS.length - 1;
  const stars = moves <= 10 ? 3 : moves <= 20 ? 2 : 1;

  return (
    <div className="win-overlay">
      <div className="win-card">
        <div className="win-fireworks">🎉</div>
        <h2 className="win-title">Level Clear!</h2>
        <p className="win-level">{LEVELS[currentLevel].name}</p>
        <div className="win-stars">
          {[1, 2, 3].map(s => (
            <span key={s} className={`star ${s <= stars ? 'star--lit' : ''}`}>⭐</span>
          ))}
        </div>
        <p className="win-moves">{moves} moves</p>
        <div className="win-actions">
          {!isLast && (
            <button className="btn btn--primary" onClick={onNext}>Next Level →</button>
          )}
          {isLast && (
            <p className="win-final">🏆 You completed all levels!</p>
          )}
          <button className="btn btn--secondary" onClick={onRestart}>Retry</button>
          <button className="btn btn--ghost" onClick={onMenu}>Menu</button>
        </div>
      </div>
    </div>
  );
}
