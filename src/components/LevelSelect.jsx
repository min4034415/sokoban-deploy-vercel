import { LEVELS } from '../levels';

export default function LevelSelect({ unlockedLevel, onSelect, onBack }) {
  return (
    <div className="screen level-select">
      <button className="btn btn--ghost back-btn" onClick={onBack}>← Back</button>
      <h2 className="section-title">Select Level</h2>
      <div className="level-grid">
        {LEVELS.map((level, i) => {
          const locked = i > unlockedLevel;
          const completed = i < unlockedLevel;
          return (
            <button
              key={i}
              className={`level-btn ${locked ? 'level-btn--locked' : ''} ${completed ? 'level-btn--done' : ''}`}
              disabled={locked}
              onClick={() => !locked && onSelect(i)}
            >
              <span className="level-num">{i + 1}</span>
              <span className="level-name">{level.name}</span>
              {completed && <span className="level-badge">✓</span>}
              {locked && <span className="level-badge">🔒</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
