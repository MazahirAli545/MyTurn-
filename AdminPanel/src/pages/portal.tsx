import { useEffect, useState } from 'react';
import { useAuth } from '../auth';
import {
  api,
  ApiError,
  type Appointment,
  type Department,
  type Doctor,
  type PortalMe,
} from '../api';
import { useQuery } from '../hooks';
import { Badge, Banner, Btn, Card, DataTable, Field, StateWrap, statusTone } from '../ui';

const AVAILABILITY = ['active', 'delayed', 'paused', 'unavailable'];

// Scoped portal for a hospital_manager. Renders instead of the admin navigation;
// every call targets /portal/* which the backend scopes to the manager's own
// hospital, so there is no hospital picker anywhere in this shell.
export function PortalShell() {
  const { user, logout } = useAuth();
  const me = useQuery(() => api.get<PortalMe>('/portal/me'), []);

  return (
    <div className="app">
      <div className="main">
        <div className="topbar">
          <strong style={{ fontSize: 16 }}>{me.data?.hospital.name ?? 'Hospital Portal'}</strong>
          <div className="row">
            <span className="muted">{user?.email ?? user?.displayName ?? 'Manager'}</span>
            <Btn variant="secondary" onClick={logout}>
              Sign out
            </Btn>
          </div>
        </div>
        <div className="content">
          <h1>Hospital Portal</h1>
          <StateWrap loading={me.loading} error={me.error}>
            {me.data && (
              <>
                <HospitalProfileCard me={me.data} onSaved={me.reload} />
                <DepartmentsCard />
                <DoctorsCard />
                <AppointmentsCard />
              </>
            )}
          </StateWrap>
        </div>
      </div>
    </div>
  );
}

// Edit the manager's own hospital (PATCH /portal/hospital).
function HospitalProfileCard({ me, onSaved }: { me: PortalMe; onSaved: () => void }) {
  const [name, setName] = useState(me.hospital.name);
  const [location, setLocation] = useState(me.hospital.location ?? '');
  const [timezone, setTimezone] = useState(me.hospital.timezone);
  const [isOpen, setIsOpen] = useState(me.hospital.isOpen);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    setName(me.hospital.name);
    setLocation(me.hospital.location ?? '');
    setTimezone(me.hospital.timezone);
    setIsOpen(me.hospital.isOpen);
  }, [me.hospital]);

  async function save(): Promise<void> {
    setBusy(true);
    setMsg(null);
    try {
      await api.patch('/portal/hospital', {
        name,
        location: location || undefined,
        timezone,
        isOpen,
      });
      setMsg({ tone: 'success', text: 'Hospital profile saved.' });
      onSaved();
    } catch (err) {
      setMsg({ tone: 'error', text: err instanceof ApiError ? err.message : 'Failed to save.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Hospital profile">
      {msg && <Banner tone={msg.tone}>{msg.text}</Banner>}
      <div className="row">
        <Field label="Name">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Location">
          <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} />
        </Field>
        <Field label="Timezone">
          <input className="input" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
        </Field>
        <Field label="Status">
          <select
            className="input"
            value={isOpen ? 'open' : 'closed'}
            onChange={(e) => setIsOpen(e.target.value === 'open')}
          >
            <option value="open">Open</option>
            <option value="closed">Closed</option>
          </select>
        </Field>
      </div>
      <Btn onClick={save} disabled={busy || !name || !timezone}>
        Save profile
      </Btn>
    </Card>
  );
}

// List and create departments (GET/POST /portal/departments).
function DepartmentsCard() {
  const departments = useQuery(() => api.get<Department[]>('/portal/departments'), []);
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);

  async function create(): Promise<void> {
    setBusy(true);
    try {
      await api.post('/portal/departments', { name });
      setName('');
      departments.reload();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Departments">
      <div className="row">
        <Field label="Name">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Btn onClick={create} disabled={busy || !name}>
          Add department
        </Btn>
      </div>
      <StateWrap
        loading={departments.loading}
        error={departments.error}
        isEmpty={departments.data?.length === 0}
        emptyText="No departments yet."
      >
        {departments.data && (
          <DataTable
            rows={departments.data}
            keyOf={(r) => r.id}
            columns={[{ header: 'Name', render: (r) => r.name }]}
          />
        )}
      </StateWrap>
    </Card>
  );
}

// List, create, and update doctors (GET/POST /portal/doctors, PATCH /portal/doctors/:id).
function DoctorsCard() {
  const doctors = useQuery(() => api.get<Doctor[]>('/portal/doctors'), []);
  const departments = useQuery(() => api.get<Department[]>('/portal/departments'), []);
  const [departmentId, setDepartmentId] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [busy, setBusy] = useState(false);

  async function create(): Promise<void> {
    setBusy(true);
    try {
      await api.post('/portal/doctors', {
        departmentId,
        displayName,
        specialty: specialty || undefined,
      });
      setDepartmentId('');
      setDisplayName('');
      setSpecialty('');
      doctors.reload();
    } finally {
      setBusy(false);
    }
  }

  async function setAvailability(d: Doctor, availability: string): Promise<void> {
    await api.patch(`/portal/doctors/${d.id}`, { availability });
    doctors.reload();
  }

  return (
    <Card title="Doctors">
      <div className="row">
        <Field label="Department">
          <select
            className="input"
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
          >
            <option value="">Choose</option>
            {departments.data?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Name">
          <input className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </Field>
        <Field label="Specialty">
          <input className="input" value={specialty} onChange={(e) => setSpecialty(e.target.value)} />
        </Field>
        <Btn onClick={create} disabled={busy || !departmentId || !displayName}>
          Add doctor
        </Btn>
      </div>
      <StateWrap
        loading={doctors.loading}
        error={doctors.error}
        isEmpty={doctors.data?.length === 0}
        emptyText="No doctors yet."
      >
        {doctors.data && (
          <DataTable
            rows={doctors.data}
            keyOf={(r) => r.id}
            columns={[
              { header: 'Name', render: (r) => r.displayName },
              { header: 'Specialty', render: (r) => r.specialty ?? '-' },
              {
                header: 'Availability',
                render: (r) => <Badge tone={statusTone(r.availability)}>{r.availability}</Badge>,
              },
              {
                header: 'Set availability',
                render: (r) => (
                  <select
                    className="input"
                    style={{ width: 'auto' }}
                    value={r.availability}
                    onChange={(e) => setAvailability(r, e.target.value)}
                  >
                    {AVAILABILITY.map((a) => (
                      <option key={a} value={a}>
                        {a}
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
  );
}

// Own-hospital appointments (GET /portal/appointments).
function AppointmentsCard() {
  const { data, loading, error } = useQuery(
    () => api.getList<Appointment>('/portal/appointments'),
    [],
  );

  return (
    <Card title="Appointments">
      <StateWrap
        loading={loading}
        error={error}
        isEmpty={data?.items.length === 0}
        emptyText="No appointments yet."
      >
        {data && (
          <DataTable
            rows={data.items}
            keyOf={(r) => r.id}
            columns={[
              { header: 'Type', render: (r) => r.type },
              { header: 'Status', render: (r) => <Badge tone={statusTone(r.status)}>{r.status}</Badge> },
              {
                header: 'Scheduled',
                render: (r) => (r.scheduledAt ? new Date(r.scheduledAt).toLocaleString() : '-'),
              },
              { header: 'Created', render: (r) => new Date(r.createdAt).toLocaleString() },
            ]}
          />
        )}
      </StateWrap>
    </Card>
  );
}
