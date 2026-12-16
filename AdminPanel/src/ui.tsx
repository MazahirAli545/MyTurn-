import React from 'react';

export function Card({
  title,
  actions,
  children,
}: {
  title?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="card">
      {(title || actions) && (
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          {title ? <strong style={{ fontSize: 16 }}>{title}</strong> : <span />}
          {actions}
        </div>
      )}
      {children}
    </div>
  );
}

export function Btn({
  children,
  onClick,
  variant,
  disabled,
  type,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'secondary' | 'ghost';
  disabled?: boolean;
  type?: 'button' | 'submit';
}) {
  const cls = ['btn', 'sm', variant ?? ''].filter(Boolean).join(' ');
  return (
    <button type={type ?? 'button'} className={cls} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
    </label>
  );
}

export function Banner({ tone, children }: { tone: 'error' | 'success'; children: React.ReactNode }) {
  return (
    <div className={`banner ${tone}`} role="alert">
      {children}
    </div>
  );
}

export function Empty({ text }: { text: string }) {
  return <div className="empty">{text}</div>;
}

export function KeyValue({ label, value }: { label: string; value: string }) {
  return (
    <div className="row" style={{ justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
      <span className="muted">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function Loading({ text }: { text?: string }) {
  return <div className="empty">{text ?? 'Loading...'}</div>;
}

export type Tone = 'success' | 'warning' | 'error' | 'info' | '';

export function statusTone(value: string): Tone {
  const v = value.toLowerCase();
  if (['active', 'open', 'completed', 'confirmed', 'delivered', 'called', 'true'].includes(v)) return 'success';
  if (['delayed', 'paused', 'ready', 'today', 'pending', 'sent'].includes(v)) return 'warning';
  if (['unavailable', 'cancelled', 'no_show', 'missed', 'failed', 'blocked', 'false'].includes(v)) return 'error';
  return 'info';
}

export function Badge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

export interface Column<T> {
  header: string;
  render: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  columns,
  rows,
  keyOf,
}: {
  columns: Column<T>[];
  rows: T[];
  keyOf: (row: T) => string;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.header}>{col.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={keyOf(row)}>
              {columns.map((col) => (
                <td key={col.header}>{col.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Renders loading / error / empty states, or the children when data is ready.
export function StateWrap({
  loading,
  error,
  isEmpty,
  emptyText,
  children,
}: {
  loading: boolean;
  error: string | null;
  isEmpty?: boolean;
  emptyText?: string;
  children: React.ReactNode;
}) {
  if (loading) return <Loading />;
  if (error) return <Banner tone="error">{error}</Banner>;
  if (isEmpty) return <Empty text={emptyText ?? 'Nothing to show.'} />;
  return <>{children}</>;
}
