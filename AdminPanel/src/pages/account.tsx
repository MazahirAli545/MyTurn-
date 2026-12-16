import { useState } from 'react';
import { api, type Faq, type Me, type RoleCap, type Settings } from '../api';
import { useQuery } from '../hooks';
import { Badge, Card, DataTable, Field, KeyValue, StateWrap } from '../ui';

export function ProfilePage() {
  const { data, loading, error } = useQuery(() => api.get<Me>('/users/me'), []);
  return (
    <>
      <h1>Profile</h1>
      <Card title="Your account">
        <StateWrap loading={loading} error={error}>
          {data && (
            <>
              <KeyValue label="Name" value={data.displayName ?? '-'} />
              <KeyValue label="Role" value={data.role} />
              <KeyValue label="Email" value={data.email ?? '-'} />
              <KeyValue label="Phone" value={data.phone ?? '-'} />
            </>
          )}
        </StateWrap>
      </Card>
    </>
  );
}

export function SettingsPage() {
  const { data, loading, error } = useQuery(() => api.get<Settings>('/settings'), []);
  const [saved, setSaved] = useState<Settings | null>(null);
  const current = saved ?? data;

  async function patch(input: Partial<Settings>): Promise<void> {
    const next = await api.patch<Settings>('/settings', input);
    setSaved(next);
  }

  return (
    <>
      <h1>Settings</h1>
      <Card title="Preferences">
        <StateWrap loading={loading} error={error}>
          {current && (
            <>
              <Field label="Theme">
                <select className="input" value={current.theme} onChange={(e) => patch({ theme: e.target.value })}>
                  <option value="system">System</option>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </Field>
              <Field label="Locale">
                <select className="input" value={current.locale} onChange={(e) => patch({ locale: e.target.value })}>
                  <option value="en">English</option>
                  <option value="ar">Arabic</option>
                </select>
              </Field>
              <label className="row" style={{ gap: 8 }}>
                <input
                  type="checkbox"
                  checked={current.notificationsEnabled}
                  onChange={(e) => patch({ notificationsEnabled: e.target.checked })}
                />
                <span>Notifications enabled</span>
              </label>
            </>
          )}
        </StateWrap>
      </Card>
    </>
  );
}

export function SupportPage() {
  const { data, loading, error } = useQuery(() => api.get<Faq[]>('/support/faq'), []);
  return (
    <>
      <h1>Support</h1>
      <StateWrap loading={loading} error={error} isEmpty={data?.length === 0} emptyText="No help topics yet.">
        {data?.map((faq, index) => (
          <Card key={index} title={faq.question}>
            <p className="muted">{faq.answer}</p>
          </Card>
        ))}
      </StateWrap>
    </>
  );
}

export function SystemConfigPage() {
  const roles = useQuery(() => api.get<RoleCap[]>('/admin/roles'), []);
  const health = useQuery(() => api.get<{ status?: string }>('/health/ready'), []);
  return (
    <>
      <h1>System Configuration</h1>
      <Card title="Backend health">
        <StateWrap loading={health.loading} error={health.error}>
          <div className="row">
            <span>Readiness</span>
            <Badge tone="success">{health.data?.status ?? 'ready'}</Badge>
          </div>
        </StateWrap>
      </Card>
      <Card title="Roles & capabilities">
        <StateWrap loading={roles.loading} error={roles.error}>
          {roles.data && (
            <DataTable
              rows={roles.data}
              keyOf={(r) => r.role}
              columns={[
                { header: 'Role', render: (r) => r.role },
                { header: 'Capabilities', render: (r) => r.capabilities.join(', ') },
              ]}
            />
          )}
        </StateWrap>
      </Card>
    </>
  );
}
