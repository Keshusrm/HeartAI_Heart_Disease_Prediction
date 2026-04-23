import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie,
} from 'recharts';

const METRIC_LABELS = {
  accuracy:  { label: 'Accuracy',  icon: '🎯', color: '#6366f1' },
  precision: { label: 'Precision', icon: '🔬', color: '#06b6d4' },
  recall:    { label: 'Recall',    icon: '📡', color: '#22c55e' },
  f1_score:  { label: 'F1 Score',  icon: '⚖️',  color: '#f59e0b' },
};

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .get('http://127.0.0.1:8000/metrics')
      .then((res) => {
        setMetrics(res.data);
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
        <div className="skeleton h-10 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1,2,3,4].map(i => <div key={i} className="skeleton h-32" />)}
        </div>
        <div className="skeleton h-[350px]" />
      </div>
    );

  if (error)
    return (
      <div className="glass-card p-8 text-center animate-fade-in-up">
        <p className="text-red-400 text-lg font-semibold mb-2">Failed to load metrics</p>
        <p className="text-[var(--color-text-muted)] text-sm">{error}</p>
      </div>
    );

  const barData = Object.entries(METRIC_LABELS).map(([key, meta]) => ({
    name: meta.label,
    value: Number((metrics[key] * 100).toFixed(1)),
    color: meta.color,
  }));

  const pieData = [
    { name: 'Correct', value: Number((metrics.accuracy * 100).toFixed(1)), color: '#22c55e' },
    { name: 'Incorrect', value: Number(((1 - metrics.accuracy) * 100).toFixed(1)), color: '#ef4444' },
  ];

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Model Dashboard</h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Performance metrics for the heart disease classifier
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {Object.entries(METRIC_LABELS).map(([key, meta]) => (
          <div key={key} className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-2xl">{meta.icon}</span>
              <span
                className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ background: `${meta.color}20`, color: meta.color }}
              >
                {(metrics[key] * 100).toFixed(1)}%
              </span>
            </div>
            <h3 className="text-sm font-medium text-[var(--color-text-muted)]">{meta.label}</h3>
            {/* Progress bar */}
            <div className="mt-3 h-2 rounded-full bg-[var(--color-bg)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${metrics[key] * 100}%`, background: meta.color }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Bar Chart */}
        <div className="lg:col-span-2 glass-card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Metric Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="name" tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} unit="%" />
              <Tooltip
                contentStyle={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '0.75rem',
                  color: 'white',
                }}
                formatter={(v) => [`${v}%`]}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {barData.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="glass-card p-6 flex flex-col items-center">
          <h3 className="text-lg font-semibold text-white mb-4">Overall Accuracy</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={4}
                dataKey="value"
                strokeWidth={0}
              >
                {pieData.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '0.75rem',
                  color: 'white',
                }}
                formatter={(v) => [`${v}%`]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center gap-2 text-xs text-[var(--color-text-muted)]">
                <span className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                {d.name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
