export default function DPad({ onMove }) {
  return (
    <div className="dpad">
      <button className="dpad-btn dpad-up"    onClick={() => onMove({ dr: -1, dc: 0 })}>▲</button>
      <button className="dpad-btn dpad-left"  onClick={() => onMove({ dr: 0, dc: -1 })}>◄</button>
      <button className="dpad-btn dpad-center" aria-hidden>·</button>
      <button className="dpad-btn dpad-right" onClick={() => onMove({ dr: 0, dc: 1 })}>►</button>
      <button className="dpad-btn dpad-down"  onClick={() => onMove({ dr: 1, dc: 0 })}>▼</button>
    </div>
  );
}
