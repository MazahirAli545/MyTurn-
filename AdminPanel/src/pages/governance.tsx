import { api, type AuditRow, type RoleCap, type UserRow } from '../api';
import { useQuery } from '../hooks';
import { Badge, Card, DataTable, StateWrap } from '../ui';

const ASSIGNABLE = ['patient', 'caregiver', 'staff', 'admin'];

export function UsersPage() {
  const { data, loading, error, reload } = useQuery(() => api.getList<UserRow>('/admin/users'), []);

  async function setRole(u: UserRow, role: string): Promise<void> {
    await api.patch(`/admin/users/${u.id}/role`, { role });
    reload();
  }

  return (
    <>
      <h1>User Roles</h1>
      <Card title="Users">
        <StateWrap loading={loading} error={error} isEmpty={data?.items.length === 0} emptyText="No users yet.">
          {data && (
            <DataTable
              rows={data.items}
              keyOf={(r) => r.id}
              columns={[
                { header: 'Name', render: (r) => r.displayName ?? '-' },
                { header: 'Email', render: (r) => r.email ?? '-' },
                { header: 'Phone', render: (r) => r.phone ?? '-' },
                { header: 'Role', render: (r) => <Badge tone="info">{r.role}</Badge> },
                {
                  header: 'Assign role',
                  render: (r) =>
                    r.role === 'system' ? (
                      <span className="muted">reserved</span>
                    ) : (
                      <select className="input" style={{ width: 'auto' }} value={r.role} onChange={(e) => setRole(r, e.target.value)}>
                        {ASSIGNABLE.map((role) => (
                          <option key={role} value={role}>
                            {role}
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

export function PermissionsPage() {
  const { data, loading, error } = useQuery(() => api.get<RoleCap[]>('/admin/roles'), []);
  return (
    <>
      <h1>Permissions</h1>
      <StateWrap loading={loading} error={error}>
        {data?.map((role) => (
          <Card key={role.role} title={role.role}>
            <div className="row">
              {role.capabilities.map((cap) => (
                <Badge key={cap} tone="info">
                  {cap}
                </Badge>
              ))}
            </div>
          </Card>
        ))}
      </StateWrap>
    </>
  );
}

export function AuditLogsPage() {
  const { data, loading, error } = useQuery(() => api.getList<AuditRow>('/admin/audit'), []);
  return (
    <>
      <h1>Audit Logs</h1>
      <Card title="Recent activity">
        <StateWrap loading={loading} error={error} isEmpty={data?.items.length === 0} emptyText="No audit entries yet.">
          {data && (
            <DataTable
              rows={data.items}
              keyOf={(r) => r.id}
              columns={[
                { header: 'Action', render: (r) => r.action },
                { header: 'Actor role', render: (r) => r.actorRole },
                { header: 'Entity', render: (r) => (r.entityType ? `${r.entityType}${r.entityId ? ` (${r.entityId.slice(0, 8)})` : ''}` : '-') },
                { header: 'When', render: (r) => new Date(r.createdAt).toLocaleString() },
              ]}
            />
          )}
        </StateWrap>
      </Card>
    </>
  );
}
