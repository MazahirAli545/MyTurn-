import { api, type DashboardData } from '../api';
import { useQuery } from '../hooks';
import { Badge, Card, DataTable, StateWrap, statusTone } from '../ui';

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card">
      <div className="stat-label">{label}</div>
      <div className="stat">{value}</div>
    </div>
  );
}

function useDashboard() {
  return useQuery<DashboardData>(() => api.get<DashboardData>('/admin/dashboard'), []);
}

export function DashboardPage() {
  const { data, loading, error } = useDashboard();
  return (
    <>
      <h1>Dashboard</h1>
      <StateWrap loading={loading} error={error}>
        {data && (
          <>
            <div className="grid">
              <Stat label="Hospitals" value={data.counts.hospitals} />
              <Stat label="Doctors" value={data.counts.doctors} />
              <Stat label="Patients" value={data.counts.patients} />
              <Stat label="Appointments today" value={data.counts.appointmentsToday} />
              <Stat label="Active queues" value={data.counts.activeQueues} />
              <Stat label="Waiting now" value={data.counts.waiting} />
            </div>
            <Card title="Live queues">
              {data.queues.length === 0 ? (
                <p className="muted">No providers configured yet.</p>
              ) : (
                <DataTable
                  rows={data.queues}
                  keyOf={(r) => r.doctorId}
                  columns={[
                    { header: 'Doctor', render: (r) => r.displayName },
                    { header: 'Availability', render: (r) => <Badge tone={statusTone(r.availability)}>{r.availability}</Badge> },
                    { header: 'Waiting', render: (r) => String(r.waitingCount) },
                    { header: 'Now serving', render: (r) => r.currentToken ?? '-' },
                  ]}
                />
              )}
            </Card>
          </>
        )}
      </StateWrap>
    </>
  );
}

export function ReportsPage() {
  const { data, loading, error } = useDashboard();
  return (
    <>
      <h1>Reports & Analytics</h1>
      <StateWrap loading={loading} error={error}>
        {data && (
          <Card title="Platform metrics">
            <div className="grid">
              <Stat label="Hospitals" value={data.counts.hospitals} />
              <Stat label="Doctors" value={data.counts.doctors} />
              <Stat label="Patients" value={data.counts.patients} />
              <Stat label="Appointments today" value={data.counts.appointmentsToday} />
              <Stat label="Active queues" value={data.counts.activeQueues} />
              <Stat label="Waiting now" value={data.counts.waiting} />
            </div>
          </Card>
        )}
      </StateWrap>
    </>
  );
}
