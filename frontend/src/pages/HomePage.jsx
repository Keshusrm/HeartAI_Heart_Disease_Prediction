import { Link } from 'react-router-dom';

export default function HomePage() {
  const features = [
    {
      icon: '📊',
      title: 'Dataset Explorer',
      desc: 'Browse and analyze the heart disease dataset with interactive tables and statistics.',
      link: '/dataset',
      color: 'from-blue-500/20 to-blue-600/5',
    },
    {
      icon: '📈',
      title: 'Dashboard & Metrics',
      desc: 'View model performance metrics including accuracy, precision, recall, and F1 score.',
      link: '/dashboard',
      color: 'from-emerald-500/20 to-emerald-600/5',
    },
    {
      icon: '🔲',
      title: 'Confusion Matrix',
      desc: 'Visualize true/false positives and negatives in an interactive heatmap.',
      link: '/confusion',
      color: 'from-amber-500/20 to-amber-600/5',
    },
    {
      icon: '🫀',
      title: 'Predict',
      desc: 'Enter patient data and get an instant heart disease prediction from our ML model.',
      link: '/predict',
      color: 'from-rose-500/20 to-rose-600/5',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="relative py-16 md:py-24 px-6 overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="relative max-w-3xl mx-auto text-center animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-medium mb-6">
            <span className="pulse-dot bg-indigo-400" />
            ML-Powered Cardiac Analysis
          </div>

          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-5">
            <span className="gradient-text">Heart Disease</span>
            <br />
            <span className="text-white">Prediction System</span>
          </h1>

          <p className="text-[var(--color-text-muted)] text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Leveraging machine learning to assist clinicians in early detection of
            heart disease. Explore data, evaluate model performance, and run
            real-time predictions.
          </p>

          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link
              to="/predict"
              className="px-7 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-semibold text-sm shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-[1.03] transition-all duration-200"
            >
              Run a Prediction →
            </Link>
            <Link
              to="/dashboard"
              className="px-7 py-3 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text-muted)] font-semibold text-sm hover:text-white hover:border-indigo-500/40 transition-all duration-200"
            >
              View Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-6 pb-16">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-5">
          {features.map((f) => (
            <Link
              key={f.link}
              to={f.link}
              className="glass-card p-6 group cursor-pointer"
            >
              <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} text-2xl mb-4`}>
                {f.icon}
              </div>
              <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-indigo-400 transition-colors">
                {f.title}
              </h3>
              <p className="text-sm text-[var(--color-text-muted)] leading-relaxed">
                {f.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Stats bar */}
      <section className="px-6 pb-16">
        <div className="max-w-5xl mx-auto glass-card p-6 flex flex-col md:flex-row items-center justify-around gap-6">
          {[
            { value: '303', label: 'Patient Records' },
            { value: '13', label: 'Input Features' },
            { value: '~85%', label: 'Model Accuracy' },
            { value: '< 1s', label: 'Prediction Time' },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <div className="text-3xl font-bold gradient-text">{s.value}</div>
              <div className="text-xs text-[var(--color-text-muted)] mt-1 uppercase tracking-wider">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
