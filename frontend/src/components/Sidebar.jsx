import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/',          label: 'Home',             icon: '🏠' },
  { path: '/dataset',   label: 'Dataset',          icon: '📊' },
  { path: '/dashboard', label: 'Dashboard',        icon: '📈' },
  { path: '/confusion', label: 'Confusion Matrix',  icon: '🔲' },
  { path: '/predict',   label: 'Predict',          icon: '🫀' },
];

export default function Sidebar() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-40 flex flex-col transition-all duration-300 border-r border-[var(--color-border)] ${
        collapsed ? 'w-[72px]' : 'w-[var(--sidebar-width)]'
      }`}
      style={{
        background: 'linear-gradient(180deg, rgba(15,23,42,0.97) 0%, rgba(30,41,59,0.95) 100%)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-5 border-b border-[var(--color-border)]">
        {!collapsed && (
          <div className="flex items-center gap-2.5 animate-fade-in-up">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-white font-bold text-lg shadow-lg">
              H
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">HeartAI</h1>
              <p className="text-[10px] text-[var(--color-text-muted)] tracking-wider uppercase">Diagnostic Suite</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[var(--color-surface-hover)] text-[var(--color-text-muted)] hover:text-white transition-colors text-sm"
          aria-label="Toggle sidebar"
        >
          {collapsed ? '→' : '←'}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-500/20 to-cyan-500/10 text-white shadow-sm'
                  : 'text-[var(--color-text-muted)] hover:text-white hover:bg-[var(--color-surface-hover)]'
              }`}
              title={collapsed ? item.label : undefined}
            >
              {/* Active indicator bar */}
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-indigo-500 rounded-r-full" />
              )}
              <span className="text-lg flex-shrink-0">{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-4 py-4 border-t border-[var(--color-border)]">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <span className="pulse-dot bg-green-400" />
            <span className="text-xs text-[var(--color-text-muted)]">System Online</span>
          </div>
        )}
      </div>
    </aside>
  );
}
