import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';

const COLUMNS = [
  'age','sex','cp','trestbps','chol','fbs',
  'restecg','thalach','exang','oldpeak','slope','ca','thal','target',
];

export default function DatasetPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const perPage = 15;

  useEffect(() => {
    axios
      .get('http://127.0.0.1:8000/dataset')
      .then((res) => {
        setData(res.data.data || res.data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const filtered = useMemo(() => {
    if (!search) return data;
    return data.filter((row) =>
      Object.values(row).some((v) =>
        String(v).toLowerCase().includes(search.toLowerCase())
      )
    );
  }, [data, search]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const pageData = filtered.slice(page * perPage, (page + 1) * perPage);

  if (loading)
    return (
      <div className="space-y-4 animate-fade-in-up">
        <div className="skeleton h-10 w-64" />
        <div className="skeleton h-[400px] w-full" />
      </div>
    );

  if (error)
    return (
      <div className="glass-card p-8 text-center animate-fade-in-up">
        <p className="text-red-400 text-lg font-semibold mb-2">Failed to load dataset</p>
        <p className="text-[var(--color-text-muted)] text-sm">{error}</p>
      </div>
    );

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Dataset Explorer</h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-1">
            {filtered.length} records found
          </p>
        </div>
        <input
          type="text"
          placeholder="Search records..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          className="w-full md:w-64 px-4 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-sm text-white placeholder-[var(--color-text-muted)] focus:outline-none focus:border-indigo-500 transition-colors"
        />
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                  #
                </th>
                {COLUMNS.map((col) => (
                  <th
                    key={col}
                    className="px-4 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageData.map((row, i) => (
                <tr
                  key={i}
                  className="border-b border-[var(--color-border)]/50 hover:bg-[var(--color-surface-hover)]/50 transition-colors"
                >
                  <td className="px-4 py-3 text-[var(--color-text-muted)]">
                    {page * perPage + i + 1}
                  </td>
                  {COLUMNS.map((col) => (
                    <td key={col} className="px-4 py-3 text-white whitespace-nowrap">
                      {col === 'target' ? (
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            row[col] === 1
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-green-500/20 text-green-400'
                          }`}
                        >
                          {row[col] === 1 ? 'Disease' : 'Healthy'}
                        </span>
                      ) : (
                        row[col]
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-4 py-2 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm text-white disabled:opacity-40 hover:bg-[var(--color-surface-hover)] transition-colors"
          >
            ← Prev
          </button>
          <span className="text-sm text-[var(--color-text-muted)]">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="px-4 py-2 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm text-white disabled:opacity-40 hover:bg-[var(--color-surface-hover)] transition-colors"
          >
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
