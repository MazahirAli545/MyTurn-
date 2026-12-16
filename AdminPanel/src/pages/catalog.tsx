import { useState } from 'react';
import { api, ApiError, type Department, type Doctor, type Hospital, type Manager } from '../api';
import { useQuery } from '../hooks';
import { Badge, Banner, Btn, Card, DataTable, Field, StateWrap, statusTone } from '../ui';

const AVAILABILITY = ['active', 'delayed', 'paused', 'unavailable'];

export function HospitalsPage() {
  const { data, loading, error, reload } = useQuery(() => api.getList<Hospital>('/admin/hospitals'), []);
  const [name, setName] = useState('');
  const [timezone, setTimezone] = useState('Asia/Dubai');
  const [location, setLocation] = useState('');
  const [busy, setBusy] = useState(false);

  async function create(): Promise<void> {
    setBusy(true);
    try {
      await api.post('/admin/hospitals', { name, timezone, location: location || undefined, isOpen: true });
      setName('');
      setLocation('');
      reload();
    } finally {
      setBusy(false);
    }
  }

  async function toggle(h: Hospital): Promise<void> {
    await api.patch(`/admin/hospitals/${h.id}`, { isOpen: !h.isOpen });
    reload();
  }

  return (
    <>
      <h1>Hospital Management</h1>
      <Card title="Add hospital">
        <div className="row">
          <Field label="Name">
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Timezone">
            <input className="input" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
          </Field>
          <Field label="Location">
            <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} />
          </Field>
        </div>
        <Btn onClick={create} disabled={busy || !name || !timezone}>
          Create hospital
        </Btn>
      </Card>
      <Card title="Hospitals">
        <StateWrap loading={loading} error={error} isEmpty={data?.items.length === 0} emptyText="No hospitals yet.">
          {data && (
            <DataTable
              rows={data.items}
              keyOf={(r) => r.id}
              columns={[
                { header: 'Name', render: (r) => r.name },
                { header: 'Location', render: (r) => r.location ?? '-' },
                { header: 'Timezone', render: (r) => r.timezone },
                { header: 'Status', render: (r) => <Badge tone={r.isOpen ? 'success' : 'error'}>{r.isOpen ? 'Open' : 'Closed'}</Badge> },
                {
                  header: '',
                  render: (r) => (
                    <Btn variant="secondary" onClick={() => toggle(r)}>
                      {r.isOpen ? 'Close' : 'Open'}
                    </Btn>
                  ),
                },
              ]}
            />
          )}
        </StateWrap>
      </Card>
      <ManagerCredentialsCard hospitals={data?.items ?? []} />
    </>
  );
}

// Admin-only: provision (create or update) a hospital_manager credential for a
// selected hospital. Posts to POST /admin/hospitals/:id/managers.
function ManagerCredentialsCard({ hospitals }: { hospitals: Hospital[] }) {
  const [hospitalId, setHospitalId] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  async function submit(): Promise<void> {
    setBusy(true);
    setMsg(null);
    try {
      const manager = await api.post<Manager>(`/admin/hospitals/${hospitalId}/managers`, {
        email,
        displayName: displayName || undefined,
        temporaryPassword: password,
      });
      setMsg({ tone: 'success', text: `Manager credential saved for ${manager.email ?? email}.` });
      setEmail('');
      setDisplayName('');
      setPassword('');
    } catch (err) {
      const text = err instanceof ApiError ? err.message : 'Failed to save manager credential.';
      setMsg({ tone: 'error', text });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card title="Hospital manager credential">
      {msg && <Banner tone={msg.tone}>{msg.text}</Banner>}
      <div className="row">
        <Field label="Hospital">
          <select className="input" value={hospitalId} onChange={(e) => setHospitalId(e.target.value)}>
            <option value="">Choose a hospital</option>
            {hospitals.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Email">
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Display name">
          <input className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
        </Field>
        <Field label="Temporary password">
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
      </div>
      <Btn onClick={submit} disabled={busy || !hospitalId || !email || password.length < 8}>
        Save manager credential
      </Btn>
    </Card>
  );
}

export function DepartmentsPage() {
  const hospitals = useQuery(() => api.getList<Hospital>('/admin/hospitals'), []);
  const [hospitalId, setHospitalId] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const departments = useQuery(
    () => (hospitalId ? api.get<Department[]>(`/admin/hospitals/${hospitalId}/departments`) : Promise.resolve<Department[]>([])),
    [hospitalId],
  );

  async function create(): Promise<void> {
    setBusy(true);
    try {
      await api.post(`/admin/hospitals/${hospitalId}/departments`, { name });
      setName('');
      departments.reload();
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <h1>Department Management</h1>
      <Card title="Select hospital">
        <StateWrap loading={hospitals.loading} error={hospitals.error}>
          <Field label="Hospital">
            <select className="input" value={hospitalId} onChange={(e) => setHospitalId(e.target.value)}>
              <option value="">Choose a hospital</option>
              {hospitals.data?.items.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </Field>
        </StateWrap>
      </Card>
      {hospitalId && (
        <>
          <Card title="Add department">
            <div className="row">
              <Field label="Name">
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
              <Btn onClick={create} disabled={busy || !name}>
                Create department
              </Btn>
            </div>
          </Card>
          <Card title="Departments">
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
        </>
      )}
    </>
  );
}

export function DoctorsPage() {
  const { data, loading, error, reload } = useQuery(() => api.getList<Doctor>('/admin/doctors'), []);
  const hospitals = useQuery(() => api.getList<Hospital>('/admin/hospitals'), []);
  const [hospitalId, setHospitalId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [busy, setBusy] = useState(false);
  const departments = useQuery(
    () => (hospitalId ? api.get<Department[]>(`/admin/hospitals/${hospitalId}/departments`) : Promise.resolve<Department[]>([])),
    [hospitalId],
  );

  async function create(): Promise<void> {
    setBusy(true);
    try {
      await api.post('/admin/doctors', { hospitalId, departmentId, displayName, specialty: specialty || undefined });
      setDisplayName('');
      setSpecialty('');
      reload();
    } finally {
      setBusy(false);
    }
  }

  async function setAvailability(d: Doctor, availability: string): Promise<void> {
    await api.patch(`/admin/doctors/${d.id}`, { availability });
    reload();
  }

  return (
    <>
      <h1>Doctor Management</h1>
      <Card title="Add doctor">
        <div className="row">
          <Field label="Hospital">
            <select
              className="input"
              value={hospitalId}
              onChange={(e) => {
                setHospitalId(e.target.value);
                setDepartmentId('');
              }}
            >
              <option value="">Choose</option>
              {hospitals.data?.items.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Department">
            <select className="input" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} disabled={!hospitalId}>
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
        </div>
        <Btn onClick={create} disabled={busy || !hospitalId || !departmentId || !displayName}>
          Create doctor
        </Btn>
      </Card>
      <Card title="Doctors">
        <StateWrap loading={loading} error={error} isEmpty={data?.items.length === 0} emptyText="No doctors yet.">
          {data && (
            <DataTable
              rows={data.items}
              keyOf={(r) => r.id}
              columns={[
                { header: 'Name', render: (r) => r.displayName },
                { header: 'Specialty', render: (r) => r.specialty ?? '-' },
                { header: 'Availability', render: (r) => <Badge tone={statusTone(r.availability)}>{r.availability}</Badge> },
                {
                  header: 'Set availability',
                  render: (r) => (
                    <select className="input" style={{ width: 'auto' }} value={r.availability} onChange={(e) => setAvailability(r, e.target.value)}>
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
    </>
  );
}
