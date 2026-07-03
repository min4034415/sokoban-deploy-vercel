import { useReducer, useEffect, useRef, useState } from 'react';
import { gameReducer, getInitialState } from './gameReducer';
import { LEVELS } from './levels';
import GameBoard from './components/GameBoard';
import WinOverlay from './components/WinOverlay';
import DPad from './components/DPad';
import { fetchGlobalAppleCount, incrementGlobalAppleCount } from './supabaseClient';
import './App.css';

const DIRS = {
  ArrowUp:    { dr: -1, dc: 0 },
  ArrowDown:  { dr: 1,  dc: 0 },
  ArrowLeft:  { dr: 0,  dc: -1 },
  ArrowRight: { dr: 0,  dc: 1 },
  w: { dr: -1, dc: 0 },
  s: { dr: 1,  dc: 0 },
  a: { dr: 0,  dc: -1 },
  d: { dr: 0,  dc: 1 },
};

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, getInitialState);
  const [activeTab, setActiveTab] = useState('home'); // 'home' | 'game' | 'levels' | 'stats' | 'settings'
  const [soundOn, setSoundOn] = useState(true);
  const syncedAppleEvents = useRef(0);

  useEffect(() => {
    let active = true;

    fetchGlobalAppleCount()
      .then((count) => {
        if (active) dispatch({ type: 'SET_APPLE_COUNT', count });
      })
      .catch((error) => {
        console.warn('Unable to load apple count from Supabase:', error);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const pendingEvents = state.applePickupEvents - syncedAppleEvents.current;
    if (pendingEvents <= 0) return;

    syncedAppleEvents.current = state.applePickupEvents;
    let active = true;

    async function syncApplePickups() {
      let latestCount = null;

      try {
        for (let i = 0; i < pendingEvents; i += 1) {
          latestCount = await incrementGlobalAppleCount();
        }

        if (active && latestCount !== null) {
          dispatch({ type: 'SET_APPLE_COUNT', count: latestCount });
        }
      } catch (error) {
        console.warn('Unable to save apple count to Supabase:', error);
      }
    }

    syncApplePickups();

    return () => {
      active = false;
    };
  }, [state.applePickupEvents]);

  // Sync state screen changes to active tabs
  useEffect(() => {
    if (state.screen === 'game') {
      setActiveTab('game');
    } else if (state.screen === 'menu') {
      setActiveTab('home');
    }
  }, [state.screen]);

  // Keyboard controls
  useEffect(() => {
    const handler = (e) => {
      if (activeTab !== 'game' || state.won) return;
      const dir = DIRS[e.key];
      if (dir) {
        e.preventDefault();
        dispatch({ type: 'MOVE', dir });
      }
      if (e.key === 'z' || e.key === 'Z') dispatch({ type: 'UNDO' });
      if (e.key === 'r' || e.key === 'R') dispatch({ type: 'RESTART' });
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeTab, state.won]);

  // Swipe support
  useEffect(() => {
    if (activeTab !== 'game' || state.won) return;
    let startX = 0, startY = 0;
    const onTouchStart = (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };
    const onTouchEnd = (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      const absDx = Math.abs(dx), absDy = Math.abs(dy);
      if (Math.max(absDx, absDy) < 20) return;
      if (absDx > absDy) {
        dispatch({ type: 'MOVE', dir: dx > 0 ? { dr: 0, dc: 1 } : { dr: 0, dc: -1 } });
      } else {
        dispatch({ type: 'MOVE', dir: dy > 0 ? { dr: 1, dc: 0 } : { dr: -1, dc: 0 } });
      }
    };
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [activeTab, state.won]);

  // Reset local storage progress
  const handleResetProgress = () => {
    if (confirm('Are you sure you want to reset all unlocked levels?')) {
      localStorage.removeItem('sokoban_progress');
      window.location.reload();
    }
  };

  const currentLevelData = LEVELS[state.currentLevel];
  const progressPercent = ((state.unlockedLevel) / (LEVELS.length - 1)) * 100;

  return (
    <div className="spatial-shell">
      <div className="spatial-window">
        {/* Left Side Navigation (visionOS Sidebar) */}
        <aside className="spatial-sidebar">
          <div className="spatial-logo" onClick={() => setActiveTab('home')}></div>
          <nav className="sidebar-nav">
            <button 
              className={`sidebar-btn ${activeTab === 'home' ? 'active' : ''}`} 
              onClick={() => { dispatch({ type: 'GO_MENU' }); setActiveTab('home'); }}
              title="Home Menu"
            >
              🏠
            </button>
            <button 
              className={`sidebar-btn ${activeTab === 'game' ? 'active' : ''}`} 
              onClick={() => {
                if (state.screen !== 'game') {
                  dispatch({ type: 'START_LEVEL', level: state.unlockedLevel });
                }
                setActiveTab('game');
              }}
              title="Game Screen"
            >
              🎮
            </button>
            <button 
              className={`sidebar-btn ${activeTab === 'levels' ? 'active' : ''}`} 
              onClick={() => setActiveTab('levels')}
              title="Select Level"
            >
              🗺️
            </button>
            <button 
              className={`sidebar-btn ${activeTab === 'stats' ? 'active' : ''}`} 
              onClick={() => setActiveTab('stats')}
              title="Sokoban Stats"
            >
              📊
            </button>
          </nav>
          <button 
            className={`sidebar-btn ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
            title="Settings"
          >
            ⚙️
          </button>
        </aside>

        {/* Right Side Content Pane */}
        <main className="spatial-content">
          {/* TAB 1: HOME/MENU */}
          {activeTab === 'home' && (
            <div className="spatial-home">
              <div style={{ fontSize: '72px', filter: 'drop-shadow(0 0 20px var(--amber))' }}>🔦</div>
              <div className="spatial-title-wrap">
                <h1 className="spatial-home-title">Cave Sokoban</h1>
                <p className="spatial-home-subtitle">Spatial Edition • Push rocks to crystals</p>
              </div>
              <div className="spatial-home-btn-group">
                <button 
                  className="spatial-btn spatial-btn-primary"
                  onClick={() => dispatch({ type: 'START_LEVEL', level: state.unlockedLevel })}
                >
                  ▶ Play Level {state.unlockedLevel + 1}
                </button>
                <button 
                  className="spatial-btn"
                  onClick={() => setActiveTab('levels')}
                >
                  ☰ Level Grid
                </button>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-dim)', marginTop: '20px' }}>
                Arrow Keys / WASD • Swipe on mobile • Z = Undo • R = Reset
              </p>
            </div>
          )}

          {/* TAB 2: GAMEPLAY SCREEN */}
          {activeTab === 'game' && (
            <div className="gameplay-layout">
              {/* Left Board Pane */}
              <div className="gameplay-board-pane">
                <GameBoard grid={state.grid} />
              </div>

              {/* Right Control Pane */}
              <div className="gameplay-control-pane">
                <div className="gameplay-header">
                  <div>
                    <h3>{currentLevelData.name}</h3>
                    <p>Level {state.currentLevel + 1} of {LEVELS.length}</p>
                  </div>
                  <span className="apple-counter">🍎 {state.appleCount}</span>
                </div>

                <div className="gameplay-stats-box">
                  <div className="g-stat">
                    <div className="g-stat-val" style={{ color: 'var(--crystal-teal)' }}>
                      {state.moves}
                    </div>
                    <div className="g-stat-lbl">Moves</div>
                  </div>
                  <div className="g-stat">
                    <div className="g-stat-val" style={{ color: 'var(--amber)' }}>
                      {state.history.length}
                    </div>
                    <div className="g-stat-lbl">Undos Left</div>
                  </div>
                </div>

                <div className="game-controls-actions">
                  <div className="action-row-buttons">
                    <button 
                      className="spatial-btn" 
                      onClick={() => dispatch({ type: 'UNDO' })}
                      disabled={state.history.length === 0 || state.won}
                    >
                      ↩ Undo Move
                    </button>
                    <button 
                      className="spatial-btn" 
                      onClick={() => dispatch({ type: 'RESTART' })}
                      disabled={state.won}
                    >
                      ↺ Restart
                    </button>
                  </div>

                  <DPad onMove={(dir) => dispatch({ type: 'MOVE', dir })} />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LEVEL SELECT */}
          {activeTab === 'levels' && (
            <div>
              <div className="levels-header">
                <h2>Select Level</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Choose a level to challenge</p>
              </div>
              <div className="levels-scroll">
                <div className="levels-grid">
                  {LEVELS.map((level, i) => {
                    const locked = i > state.unlockedLevel;
                    const completed = i < state.unlockedLevel;
                    return (
                      <button
                        key={i}
                        className={`spatial-level-card ${locked ? 'locked' : ''} ${completed ? 'completed' : ''}`}
                        disabled={locked}
                        onClick={() => {
                          dispatch({ type: 'START_LEVEL', level: i });
                          setActiveTab('game');
                        }}
                      >
                        <div>
                          <span className="lvl-card-num">LEVEL {i + 1}</span>
                          <h4 className="lvl-card-name">{level.name}</h4>
                        </div>
                        <span className="lvl-card-badge">
                          {completed && '✓'}
                          {locked && '🔒'}
                          {!locked && !completed && '▶'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: STATS & ACHIEVEMENTS */}
          {activeTab === 'stats' && (
            <div className="stats-container">
              <div className="levels-header">
                <h2>Sokoban Statistics</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Track your move efficiency and trophies</p>
              </div>

              <div className="stats-grid">
                <div className="stat-box">
                  <div className="stat-title">Levels Cleared</div>
                  <div className="stat-value" style={{ color: 'var(--system-green)' }}>
                    {state.unlockedLevel} / {LEVELS.length}
                  </div>
                  <div className="stat-desc">
                    {Math.round(progressPercent)}% of descent complete
                  </div>
                </div>

                <div className="stat-box">
                  <div className="stat-title">Apples Collected</div>
                  <div className="stat-value" style={{ color: 'var(--system-red)' }}>
                    {state.appleCount} 🍎
                  </div>
                  <div className="stat-desc">Global lifetime total</div>
                </div>

                <div className="stat-box">
                  <div className="stat-title">Move Efficiency</div>
                  <div className="stat-value" style={{ color: 'var(--system-accent)' }}>
                    {state.moves > 0 ? Math.round((state.currentLevel + 1) * 1000 / state.moves) : '100'}%
                  </div>
                  <div className="stat-desc">Target movements ratio</div>
                </div>
              </div>

              <div className="stats-rings-row">
                <div style={{ position: 'relative', width: '70px', height: '70px' }}>
                  <svg viewBox="0 0 36 36" style={{ transform: 'rotate(-90deg)', width: '100%', height: '100%' }}>
                    <path stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                    <path stroke="var(--crystal-teal)" strokeWidth="6" strokeDasharray={`${progressPercent}, 100`} strokeLinecap="round" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
                  </svg>
                </div>
                <div>
                  <h4 style={{ fontWeight: '500' }}>Overall Goal Ring</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '4px' }}>
                    Push the remaining rocks to crystal nodes to illuminate the portal rings.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SYSTEM SETTINGS */}
          {activeTab === 'settings' && (
            <div className="settings-section">
              <div className="levels-header">
                <h2>Settings</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Adjust interface behaviors and progress</p>
              </div>

              <div className="settings-row">
                <div>
                  <h4>Audio Effects</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '2px' }}>Sound cues during pushes and goal matches</p>
                </div>
                <div 
                  className={`toggle-switch ${soundOn ? 'on' : ''}`}
                  onClick={() => setSoundOn(!soundOn)}
                >
                  <div className="toggle-handle"></div>
                </div>
              </div>

              <div className="settings-row">
                <div>
                  <h4>Reset Campaign Data</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '2px' }}>Wipe all local progress and level unlock history</p>
                </div>
                <button 
                  className="spatial-btn" 
                  style={{ borderColor: 'rgba(255, 69, 58, 0.4)', color: 'var(--system-red)' }}
                  onClick={handleResetProgress}
                >
                  Reset Game
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Level Win Overlay */}
      {state.won && (
        <WinOverlay
          currentLevel={state.currentLevel}
          moves={state.moves}
          onNext={() => dispatch({ type: 'NEXT_LEVEL' })}
          onRestart={() => dispatch({ type: 'RESTART' })}
          onMenu={() => { dispatch({ type: 'GO_MENU' }); setActiveTab('home'); }}
        />
      )}
    </div>
  );
}
