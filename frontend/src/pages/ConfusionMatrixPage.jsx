import { useState, useEffect } from 'react';
import axios from 'axios';

const LABELS = ['No Disease', 'Disease'];

function HeatCell({ value, max, row, col }) {
  const intensity = max > 0 ? value / max : 0;
  const isDiagonal = row === col;
  const bg = isDiagonal
    ? `rgba(34, 197, 94, ${0.15 + intensity * 0.6})`
    : `rgba(239, 68, 68, ${0.1 + intensity * 0.5})`;
  const textColor = isDiagonal ? '#4ade80' : '#f87171';

  return (
    <div
      className="flex flex-col items-center justify-center aspect-square rounded-2xl transition-all duration-300 hover:scale-105"
      style={{ background: bg }}
    >
      <span className="text-3xl md:text-4xl font-bold" style={{ color: textColor }}>
        {value}
      </span>
      <span className="text-xs text-[var(--color-text-muted)] mt-1">
        {isDiagonal ? (row === 0 ? 'True Neg' : 'True Pos') : (row === 0 ? 'False Pos' : 'False Neg')}
      </span>
    </div>
  );
}

export default function ConfusionMatrixPage() {
  const [matrix, setMatrix] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .get('http://127.0.0.1:8000/confusion-matrix')
      .then((res) => {
        setMatrix(res.data.matrix || res.data.confusion_matrix || res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading)
    return (
      <div className="space-y-6 animate-fade-in-up">
        <div className="skeleton h-10 w-56" />
        <div className="skeleton h-[400px] max-w-lg mx-auto" />
      </div>
    );

  if (error)
    return (
      <div className="glass-card p-8 text-center animate-fade-in-up">
        <p className="text-red-400 text-lg font-semibold mb-2">Failed to load confusion matrix</p>
        <p className="text-[var(--color-text-muted)] text-sm">{error}</p>
      </div>
    );

  const flat = matrix.flat();
  const max = Math.max(...flat);
  const total = flat.reduce((a, b) => a + b, 0);
  const correct = (matrix[0]?.[0] || 0) + (matrix[1]?.[1] || 0);
  const accuracy = total > 0 ? ((correct / total) * 100).toFixed(1) : 0;

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h2 className="text-2xl font-bold text-white">Confusion Matrix</h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Classification performance on the test set
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Matrix */}
        <div className="glass-card p-8 w-full max-w-md mx-auto lg:mx-0">
          {/* Column headers */}
          <div className="mb-2 text-center">
            <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">
              Predicted
            </span>
          </div>
          <div className="grid grid-cols-[auto_1fr_1fr] gap-3">
            <div /> {/* empty corner */}
            {LABELS.map((l) => (
              <div key={l} className="text-center text-xs font-semibold text-indigo-400 uppercase tracking-wider py-2">
                {l}
              </div>
            ))}
            {matrix.map((row, ri) => (
              <>
                <div
                  key={`label-${ri}`}
                  className="flex items-center text-xs font-semibold text-indigo-400 uppercase tracking-wider"
                  style={{ writingMode: 'horizontal-tb' }}
                >
                  {LABELS[ri]}
                </div>
                {row.map((val, ci) => (
                  <HeatCell key={`${ri}-${ci}`} value={val} max={max} row={ri} col={ci} />
                ))}
              </>
            ))}
          </div>
          <div className="mt-2 text-center">
            <span className="text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-widest">
              ↑ Actual
            </span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="flex-1 grid grid-cols-2 gap-4 w-full max-w-md">
          {[
            { label: 'True Positives',  value: matrix[1]?.[1] || 0, color: '#22c55e' },
            { label: 'True Negatives',  value: matrix[0]?.[0] || 0, color: '#06b6d4' },
            { label: 'False Positives', value: matrix[0]?.[1] || 0, color: '#f59e0b' },
            { label: 'False Negatives', value: matrix[1]?.[0] || 0, color: '#ef4444' },
          ].map((s) => (
            <div key={s.label} className="glass-card p-5 text-center">
              <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-1">{s.label}</div>
            </div>
          ))}
          <div className="col-span-2 glass-card p-5 text-center">
            <div className="text-3xl font-bold gradient-text">{accuracy}%</div>
            <div className="text-xs text-[var(--color-text-muted)] mt-1">Overall Accuracy</div>
          </div>
        </div>
      </div>
    </div>
  );
}
