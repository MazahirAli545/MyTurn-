import { api, type Appointment, type NotificationRow, type Patient } from '../api';
import { useQuery } from '../hooks';
import { Badge, Card, DataTable, StateWrap, statusTone } from '../ui';

function fmt(date: string | null): string {
  return date ? new Date(date).toLocaleString() : '-';
}

export function PatientsPage() {
  const { data, loading, error } = useQuery(() => api.getList<Patient>('/admin/patients'), []);
  return (
    <>
      <h1>Patient Management</h1>
      <Card title="Patients">
        <StateWrap loading={loading} error={error} isEmpty={data?.items.length === 0} emptyText="No patients yet.">
          {data && (
            <DataTable
              rows={data.items}
              keyOf={(r) => r.id}
              columns={[
                { header: 'Name', render: (r) => r.displayName ?? '-' },
                { header: 'Contact', render: (r) => r.contactPhone ?? '-' },
                { header: 'Registered', render: (r) => fmt(r.createdAt) },
              ]}
            />
          )}
        </StateWrap>
      </Card>
    </>
  );
}

export function AppointmentsPage() {
  const { data, loading, error } = useQuery(() => api.getList<Appointment>('/admin/appointments'), []);
  return (
    <>
      <h1>Appointment Management</h1>
      <Card title="Appointments">
        <StateWrap loading={loading} error={error} isEmpty={data?.items.length === 0} emptyText="No appointments yet.">
          {data && (
            <DataTable
              rows={data.items}
              keyOf={(r) => r.id}
              columns={[
                { header: 'Type', render: (r) => r.type },
                { header: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
                { header: 'Scheduled', render: (r) => fmt(r.scheduledAt) },
                { header: 'Created', render: (r) => fmt(r.createdAt) },
              ]}
            />
          )}
        </StateWrap>
      </Card>
    </>
  );
}

export function NotificationsPage() {
  const { data, loading, error } = useQuery(() => api.getList<NotificationRow>('/admin/notifications'), []);
  return (
    <>
      <h1>Notification Management</h1>
      <Card title="Notifications">
        <StateWrap loading={loading} error={error} isEmpty={data?.items.length === 0} emptyText="No notifications yet.">
          {data && (
            <DataTable
              rows={data.items}
              keyOf={(r) => r.id}
              columns={[
                { header: 'Tier', render: (r) => r.tier },
                { header: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
                { header: 'Created', render: (r) => fmt(r.createdAt) },
              ]}
            />
          )}
        </StateWrap>
      </Card>
    </>
  );
}
