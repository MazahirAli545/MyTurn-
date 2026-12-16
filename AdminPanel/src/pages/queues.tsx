import { useState } from 'react';
import { api, ApiError, type QueueEntry, type QueueOverviewRow } from '../api';
import { useQuery } from '../hooks';
import { Badge, Btn, Card, DataTable, StateWrap, statusTone } from '../ui';

const SESSION_ACTIONS: Array<'open' | 'pause' | 'resume' | 'close'> = ['open', 'pause', 'resume', 'close'];
const ENTRY_STATUSES = ['waiting', 'ready', 'called', 'in_progress', 'completed', 'no_show', 'cancelled'];

export function QueuesPage() {
  const overview = useQuery(() => api.get<QueueOverviewRow[]>('/admin/queues'), []);
  const entries = useQuery(() => api.get<QueueEntry[]>('/admin/queues/entries'), []);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function run(label: string, fn: () => Promise<unknown>): Promise<void> {
    setBusy(label);
    setMessage(null);
    setActionError(null);
    try {
      await fn();
      setMessage('Queue updated.');
      overview.reload();
      entries.reload();
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : 'Action failed');
    } finally {
      setBusy(null);
    }
  }

  function refresh(): void {
    overview.reload();
    entries.reload();
  }

  return (
    <>
      <h1>Queue Monitoring & Live Control</h1>
      {message && <div className="banner success">{message}</div>}
      {actionError && <div className="banner error">{actionError}</div>}

      <Card title="Providers" actions={<Btn variant="secondary" onClick={refresh}>Refresh</Btn>}>
        <StateWrap
          loading={overview.loading}
          error={overview.error}
          isEmpty={overview.data?.length === 0}
          emptyText="No providers to monitor."
        >
          {overview.data && (
            <DataTable
              rows={overview.data}
              keyOf={(r) => r.doctorId}
              columns={[
                { header: 'Doctor', render: (r) => r.displayName },
                { header: 'Availability', render: (r) => <Badge tone={statusTone(r.availability)}>{r.availability}</Badge> },
                { header: 'Waiting', render: (r) => String(r.waitingCount) },
                { header: 'Now serving', render: (r) => r.currentToken ?? '-' },
                {
                  header: 'Call',
                  render: (r) => (
                    <Btn
                      disabled={busy !== null}
                      onClick={() => run(`call-${r.doctorId}`, () => api.post(`/admin/queues/${r.doctorId}/call-next`))}
                    >
                      Call next
                    </Btn>
                  ),
                },
                {
                  header: 'Session',
                  render: (r) => (
                    <div className="row">
                      {SESSION_ACTIONS.map((action) => (
                        <Btn
                          key={action}
                          variant="ghost"
                          disabled={busy !== null}
                          onClick={() => run(`${action}-${r.doctorId}`, () => api.post(`/admin/queues/${r.doctorId}/session`, { action }))}
                        >
                          {action}
                        </Btn>
                      ))}
                    </div>
                  ),
                },
              ]}
            />
          )}
        </StateWrap>
      </Card>

      <Card title="Active queue entries">
        <StateWrap
          loading={entries.loading}
          error={entries.error}
          isEmpty={entries.data?.length === 0}
          emptyText="No active entries right now."
        >
          {entries.data && (
            <DataTable
              rows={entries.data}
              keyOf={(r) => r.queueId}
              columns={[
                { header: 'Token', render: (r) => r.token },
                { header: 'Doctor', render: (r) => r.doctorName },
                { header: 'Patient', render: (r) => r.patientName ?? '-' },
                { header: 'Contact', render: (r) => r.patientPhone ?? '-' },
                { header: 'Arrival', render: (r) => <Badge tone={statusTone(r.arrivalState)}>{r.arrivalState}</Badge> },
                { header: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
                {
                  header: 'Update status',
                  render: (r) => (
                    <select
                      className="input"
                      style={{ width: 'auto' }}
                      value={r.status}
                      disabled={busy !== null}
                      onChange={(e) =>
                        run(`entry-${r.queueId}`, () => api.patch(`/admin/queues/entries/${r.queueId}`, { status: e.target.value }))
                      }
                    >
                      {ENTRY_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  ),
                },
              ]}
            />
          )}
        </StateWrap>
      </Card>
    </>
  );
}
