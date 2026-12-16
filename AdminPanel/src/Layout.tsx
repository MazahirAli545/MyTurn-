import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './auth';
import { Btn } from './ui';

const NAV: Array<{ group: string; items: Array<[string, string]> }> = [
  { group: 'Overview', items: [['/', 'Dashboard'], ['/reports', 'Reports & Analytics']] },
  {
    group: 'Management',
    items: [
      ['/hospitals', 'Hospitals'],
      ['/departments', 'Departments'],
      ['/doctors', 'Doctors'],
      ['/patients', 'Patients'],
      ['/appointments', 'Appointments'],
    ],
  },
  { group: 'Queue', items: [['/queues', 'Queue Monitoring']] },
  { group: 'Communication', items: [['/notifications', 'Notifications']] },
  { group: 'Governance', items: [['/users', 'User Roles'], ['/permissions', 'Permissions'], ['/audit', 'Audit Logs']] },
  {
    group: 'Account',
    items: [
      ['/profile', 'Profile'],
      ['/settings', 'Settings'],
      ['/support', 'Support'],
      ['/system', 'System Configuration'],
    ],
  },
];

function useTheme(): { theme: string; setTheme: (value: string) => void } {
  const [theme, setTheme] = useState<string>(() => localStorage.getItem('admin.theme') ?? 'system');
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') {
      root.removeAttribute('data-theme');
    } else {
      root.setAttribute('data-theme', theme);
    }
    localStorage.setItem('admin.theme', theme);
  }, [theme]);
  return { theme, setTheme };
}

export function Layout() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="app">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">MyTurn Admin</div>
        {NAV.map((section) => (
          <div key={section.group}>
            <div className="nav-group">{section.group}</div>
            {section.items.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </aside>
      <div className="main">
        <div className="topbar">
          <button className="btn ghost sm" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
            Menu
          </button>
          <div className="row">
            <select
              className="input"
              style={{ width: 'auto' }}
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              aria-label="Theme"
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
            <span className="muted">{user?.email ?? user?.displayName ?? 'Admin'}</span>
            <Btn variant="secondary" onClick={logout}>
              Sign out
            </Btn>
          </div>
        </div>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
