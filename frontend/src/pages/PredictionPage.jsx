import { useState } from 'react';
import axios from 'axios';

const FIELDS = [
  { key: 'age',      label: 'Age',                         placeholder: 'e.g. 63' },
  { key: 'sex',      label: 'Sex (1 = Male, 0 = Female)',  placeholder: '0 or 1' },
  { key: 'cp',       label: 'Chest Pain Type (0–3)',       placeholder: '0–3' },
  { key: 'trestbps', label: 'Resting Blood Pressure',      placeholder: 'e.g. 145' },
  { key: 'chol',     label: 'Serum Cholesterol (mg/dl)',   placeholder: 'e.g. 233' },
  { key: 'fbs',      label: 'Fasting Blood Sugar > 120',   placeholder: '0 or 1' },
  { key: 'restecg',  label: 'Resting ECG Results (0–2)',   placeholder: '0–2' },
  { key: 'thalach',  label: 'Max Heart Rate Achieved',     placeholder: 'e.g. 150' },
  { key: 'exang',    label: 'Exercise Induced Angina',     placeholder: '0 or 1' },
  { key: 'oldpeak',  label: 'ST Depression (Oldpeak)',     placeholder: 'e.g. 2.3' },
  { key: 'slope',    label: 'Slope of Peak ST (0–2)',      placeholder: '0–2' },
  { key: 'ca',       label: 'Major Vessels Colored (0–3)', placeholder: '0–3' },
  { key: 'thal',     label: 'Thalassemia (0–3)',           placeholder: '0–3' },
];

const initialValues = FIELDS.reduce((acc, f) => ({ ...acc, [f.key]: '' }), {});

export default function PredictionPage() {
  const [form, setForm] = useState(initialValues);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (key, value) => {
    // Allow only numeric values (including decimals and negatives)
    if (value !== '' && !/^-?\d*\.?\d*$/.test(value)) return;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const isValid = FIELDS.every((f) => form[f.key] !== '' && !isNaN(Number(form[f.key])));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const payload = {};
      FIELDS.forEach((f) => {
        payload[f.key] = Number(form[f.key]);
      });

      const res = await axios.post('http://127.0.0.1:8000/predict', payload);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm(initialValues);
    setResult(null);
    setError(null);
  };

  const diseaseDetected = result?.prediction === 1;

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">Heart Disease Prediction</h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          Enter patient parameters below to get an instant prediction
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Input Grid */}
        <div className="glass-card p-6 md:p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
            {FIELDS.map((f) => (
              <div key={f.key} className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">
                  {f.label}
                </label>
                <input
                  type="text"
                  inputMode="decimal"
                  required
                  value={form[f.key]}
                  onChange={(e) => handleChange(f.key, e.target.value)}
                  placeholder={f.placeholder}
                  className="px-4 py-2.5 rounded-xl bg-[var(--color-bg)] border border-[var(--color-border)] text-sm text-white placeholder-[var(--color-text-muted)]/50 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={!isValid || loading}
            className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all duration-200 flex items-center gap-2"
          >
            {loading && (
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            {loading ? 'Analyzing...' : 'Run Prediction'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-6 py-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] text-sm font-medium hover:text-white hover:border-[var(--color-text-muted)] transition-all duration-200"
          >
            Reset
          </button>
        </div>
      </form>

      {/* Error */}
      {error && (
        <div className="glass-card p-6 border-red-500/30 animate-fade-in-up" style={{ borderColor: 'rgba(239,68,68,0.3)' }}>
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="text-red-400 font-semibold">Prediction Failed</p>
              <p className="text-sm text-[var(--color-text-muted)] mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Result */}
      {result && (
        <div
          className="glass-card p-8 text-center animate-fade-in-up"
          style={{
            borderColor: diseaseDetected ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)',
            background: diseaseDetected
              ? 'linear-gradient(135deg, rgba(239,68,68,0.08), rgba(30,41,59,0.8))'
              : 'linear-gradient(135deg, rgba(34,197,94,0.08), rgba(30,41,59,0.8))',
          }}
        >
          {/* Animated icon */}
          <div
            className="w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl"
            style={{
              background: diseaseDetected ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.15)',
              animation: 'pulse-ring 2s ease-in-out infinite',
            }}
          >
            {diseaseDetected ? '💔' : '💚'}
          </div>

          <h3
            className="text-2xl font-bold mb-2"
            style={{ color: diseaseDetected ? '#f87171' : '#4ade80' }}
          >
            {diseaseDetected ? 'Heart Disease Detected' : 'No Heart Disease'}
          </h3>

          <p className="text-sm text-[var(--color-text-muted)] max-w-md mx-auto">
            {diseaseDetected
              ? 'The model predicts that this patient may have heart disease. Please consult a cardiologist for further evaluation.'
              : 'The model predicts that this patient is unlikely to have heart disease. Regular checkups are still recommended.'}
          </p>

          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] text-xs text-[var(--color-text-muted)]">
            <span className="pulse-dot" style={{ background: diseaseDetected ? '#ef4444' : '#22c55e' }} />
            Prediction: {result.prediction} &nbsp;|&nbsp; Confidence based on trained model
          </div>
        </div>
      )}
    </div>
  );
}
