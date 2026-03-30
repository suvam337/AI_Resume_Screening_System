export default function ScoreRing({ score, size = 64 }) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  let colorClass = 'low';
  if (score >= 80) colorClass = 'high';
  else if (score >= 60) colorClass = 'medium';

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="score-ring-bg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
        />
        <circle
          className={`score-ring-fill ${colorClass}`}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="score-ring-value" style={{ color: colorClass === 'high' ? 'var(--green)' : colorClass === 'medium' ? 'var(--yellow)' : 'var(--red)' }}>
        {Math.round(score)}%
      </span>
    </div>
  );
}
