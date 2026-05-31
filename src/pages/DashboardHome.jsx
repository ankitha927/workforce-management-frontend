import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getAllLeavesAPI,
  getDepartmentsAPI,
  getEmployeesAPI,
} from '../api/resources';
import styles from './Dashboard.module.css';

// ── Tiny reusables ────────────────────────────────────────────────────────────
export default function DashboardHome() {
  const { user, isAdmin, isHR, isManager, loading } = useAuth();

  // Wait for auth to finish before rendering anything
  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '60px' }}>
      <div style={{
        width: 32, height: 32,
        border: '2px solid #1e2a3a',
        borderTopColor: '#3b82f6',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (isAdmin)   return <AdminDashboard   user={user} isHR={false} />;
  if (isHR)      return <AdminDashboard   user={user} isHR={true}  />;
  if (isManager) return <ManagerDashboard user={user} />;
  return               <EmployeeDashboard user={user} />;
}
function StatCard({ label, value, sub, subColor, accent = '#3b82f6', children }) {
  return (
    <div className={styles.statCard} style={{ '--accent': accent }}>
      <p className={styles.statLabel}>{label}</p>
      {value !== undefined && <p className={styles.statValue}>{value ?? '—'}</p>}
      {sub && <p className={styles.statSub} style={{ color: subColor }}>{sub}</p>}
      {children}
    </div>
  );
}

function SectionCard({ title, action, actionTo, children }) {
  return (
    <div className={styles.sectionCard}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionTitle}>{title}</span>
        {action && <Link to={actionTo} className={styles.sectionAction}>{action} →</Link>}
      </div>
      {children}
    </div>
  );
}

function LeaveStatusBadge({ status }) {
  const map = {
    Pending:   '#fbbf24',
    Approved:  '#34d399',
    Rejected:  '#f87171',
    Cancelled: '#64748b',
    Withdrawn: '#64748b',
  };
  return (
    <span className={styles.badge} style={{ color: map[status] || '#64748b' }}>
      {status}
    </span>
  );
}

function ProgressBar({ used, total, color = '#3b82f6' }) {
  const pct = total > 0 ? Math.min(100, Math.round((used / total) * 100)) : 0;
  return (
    <div className={styles.progressWrap}>
      <div className={styles.progressTrack}>
        <div className={styles.progressFill} style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className={styles.progressLabel}>{used}/{total}d</span>
    </div>
  );
}

function Loader() {
  return (
    <div className={styles.loader}>
      <div className={styles.spin} />
    </div>
  );
}

function Empty({ text }) {
  return <p className={styles.empty}>{text}</p>;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}
function todayStr() {
  return new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}
function firstName(email = '') {
  return email.split('@')[0].split(/[._-]/)[0];
}
function initials(name = '') {
  return (name || '?').split(' ').slice(0, 2).map(p => p[0]?.toUpperCase()).join('');
}
function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// ── Admin / HR dashboard ──────────────────────────────────────────────────────
function AdminDashboard({ user, isHR }) {
  const [emps,    setEmps]    = useState([]);
  const [leaves,  setLeaves]  = useState([]);
  const [depts,   setDepts]   = useState([]);
  const [loading, setLoading] = useState(true);

 // AdminDashboard
useEffect(() => {
  Promise.all([
    getEmployeesAPI({ limit: 200 }),
    getAllLeavesAPI({ status: 'Pending', limit: 8 }),
    getDepartmentsAPI(),
  ]).then(([e, l, d]) => {
    setEmps(e.data?.employees     || []);  // ✅
    setLeaves(l.data?.leaves      || []);  // ✅
    setDepts(d.data?.departments  || []);  // ✅
  }).catch(() => {}).finally(() => setLoading(false));
}, []);

  if (loading) return <Loader />;

  const active   = emps.filter(e => e.status === 'Active').length;
  const inactive = emps.filter(e => e.status === 'Inactive').length;

  return (
    <div>
      <Header user={user} sub="Organisation overview for today."
        rolePill={isHR ? { label: 'HR Manager', style: { background: '#0a1a14', color: '#34d399', borderColor: '#0d3a22' } }
                       : { label: 'Super Admin', style: { background: '#1a0a0a', color: '#f87171', borderColor: '#3a1a1a' } }} />

      <div className={styles.statsGrid}>
        <StatCard label="Total employees" value={emps.length} sub={`${active} active`} subColor="#34d399" accent="#3b82f6" />
        <StatCard label="Inactive"        value={inactive}    sub="Deactivated"        subColor="#f87171"  accent="#ef4444" />
        <StatCard label="Departments"     value={depts.length} sub="Configured"         subColor="#60a5fa"  accent="#06b6d4" />
        <StatCard label="Pending leaves"  value={leaves.length} sub="Need approval"    subColor="#fbbf24"  accent="#f59e0b" />
      </div>

      <div className={styles.twoCol}>
        <SectionCard title="Pending approvals" action="All leaves" actionTo="/leaves">
          {leaves.length === 0
            ? <Empty text="No pending leave requests." />
            : leaves.map(l => (
              <Link key={l.id} to={`/leaves/${l.id}`} className={styles.leaveRow}>
                <div className={styles.leaveLeft}>
                  <div className={styles.avatar}>{initials(l.employee_name)}</div>
                  <div>
                    <p className={styles.leaveName}>{l.employee_name}</p>
                    <p className={styles.leaveMeta}>{l.leave_type} · {l.days_count}d · {fmtDate(l.start_date)}</p>
                  </div>
                </div>
                <LeaveStatusBadge status={l.status} />
              </Link>
            ))}
        </SectionCard>

        <SectionCard title="Departments" action="Manage" actionTo="/departments">
          {depts.length === 0
            ? <Empty text="No departments yet." />
            : depts.map(d => (
              <div key={d.id} className={styles.deptRow}>
                <div className={styles.deptDot} />
                <div>
                  <p className={styles.deptName}>{d.name}</p>
                  {d.head_name && <p className={styles.deptHead}>Head: {d.head_name}</p>}
                </div>
              </div>
            ))}
        </SectionCard>
      </div>
    </div>
  );
}

// ── Manager dashboard ─────────────────────────────────────────────────────────
function ManagerDashboard({ user }) {
  const [all,     setAll]     = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  Promise.all([
    getAllLeavesAPI({ limit: 10 }),
    getAllLeavesAPI({ status: 'Pending', limit: 6 }),
  ]).then(([a, p]) => {
    setAll(a.data?.leaves     || []);  // ✅
    setPending(p.data?.leaves || []);  // ✅
  }).catch(() => {}).finally(() => setLoading(false));
}, []);

  if (loading) return <Loader />;

  const approved = all.filter(l => l.status === 'Approved').length;
  const rejected = all.filter(l => l.status === 'Rejected').length;

  return (
    <div>
      <Header user={user} sub="Your team's leave overview."
        rolePill={{ label: 'Manager', style: { background: '#1a1500', color: '#fbbf24', borderColor: '#3a2a00' } }} />

      <div className={styles.statsGrid}>
        <StatCard label="Pending approvals" value={pending.length} sub="Needs your action" subColor="#fbbf24" accent="#f59e0b" />
        <StatCard label="Approved"           value={approved}       sub="This month"         subColor="#34d399" accent="#10b981" />
        <StatCard label="Rejected"           value={rejected}       sub="This month"         subColor="#f87171" accent="#ef4444" />
        <StatCard label="Total requests"     value={all.length}     sub="All time"            subColor="#60a5fa" accent="#3b82f6" />
      </div>

      <div className={styles.twoCol}>
        <SectionCard title="Needs your approval" action="All requests" actionTo="/leaves">
          {pending.length === 0
            ? <Empty text="No pending requests from your team." />
            : pending.map(l => (
              <div key={l.id} className={styles.approvalRow}>
                <div className={styles.leaveLeft}>
                  <div className={styles.avatar}>{initials(l.employee_name)}</div>
                  <div>
                    <p className={styles.leaveName}>{l.employee_name}</p>
                    <p className={styles.leaveMeta}>{l.leave_type} · {l.days_count}d</p>
                    <p className={styles.leaveMeta}>{fmtDate(l.start_date)} → {fmtDate(l.end_date)}</p>
                  </div>
                </div>
                <Link to={`/leaves/${l.id}`} className={styles.reviewBtn}>Review</Link>
              </div>
            ))}
        </SectionCard>

        <SectionCard title="Recent team activity" action="Full history" actionTo="/leaves">
          {all.length === 0
            ? <Empty text="No leave history yet." />
            : all.map(l => (
              <Link key={l.id} to={`/leaves/${l.id}`} className={styles.leaveRow}>
                <div className={styles.leaveLeft}>
                  <div className={styles.avatar}>{initials(l.employee_name)}</div>
                  <div>
                    <p className={styles.leaveName}>{l.employee_name}</p>
                    <p className={styles.leaveMeta}>{l.leave_type} · {l.days_count}d</p>
                  </div>
                </div>
                <LeaveStatusBadge status={l.status} />
              </Link>
            ))}
        </SectionCard>
      </div>
    </div>
  );
}

// ── Employee dashboard ────────────────────────────────────────────────────────
function EmployeeDashboard({ user }) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

 useEffect(() => {
  getAllLeavesAPI({ limit: 8 })
    .then(r => setHistory(r.data?.leaves || []))  // ✅
    .catch(() => {})
    .finally(() => setLoading(false));
}, []);

  if (loading) return <Loader />;

  const pending  = history.filter(l => l.status === 'Pending').length;
  const approved = history.filter(l => l.status === 'Approved').length;

  const mockBalance = [
    { type_name: 'Annual Leave', used_days: 5,  total_days: 18, is_paid: true,  color: '#3b82f6' },
    { type_name: 'Sick Leave',   used_days: 2,  total_days: 10, is_paid: true,  color: '#10b981' },
    { type_name: 'Casual Leave', used_days: 1,  total_days: 6,  is_paid: false, color: '#f59e0b' },
  ];

  return (
    <div>
      <Header user={user} sub="Your leave summary and recent requests."
        rolePill={{ label: 'Employee', style: { background: '#0f0f1a', color: '#c084fc', borderColor: '#2a1a4a' } }} />

      <div className={styles.statsGrid}>
        <StatCard label="Pending requests" value={pending}        sub="Awaiting approval" subColor="#fbbf24" accent="#f59e0b" />
        <StatCard label="Approved leaves"  value={approved}       sub="This year"         subColor="#34d399" accent="#10b981" />
        <StatCard label="Total requests"   value={history.length} sub="All time"          subColor="#60a5fa" accent="#3b82f6" />
        <StatCard label="Apply for leave"  accent="#8b5cf6">
          <Link to="/leaves/apply" className={styles.applyBtn}>+ New request</Link>
        </StatCard>
      </div>

      <div className={styles.twoCol}>
        <SectionCard title="Leave balance" action="Apply" actionTo="/leaves/apply">
          {mockBalance.map(b => (
            <div key={b.type_name} className={styles.balanceRow}>
              <div className={styles.balanceInfo}>
                <span className={styles.balanceName}>{b.type_name}</span>
                <span className={styles.balancePaid}>{b.is_paid ? 'Paid' : 'Unpaid'}</span>
              </div>
              <ProgressBar used={b.used_days} total={b.total_days} color={b.color} />
            </div>
          ))}
          <p className={styles.balanceNote}>Connect employee profile to see live balance.</p>
        </SectionCard>

        <SectionCard title="My recent leaves" action="Full history" actionTo="/leaves">
          {history.length === 0
            ? <Empty text="No leave requests yet." />
            : history.map(l => (
              <Link key={l.id} to={`/leaves/${l.id}`} className={styles.leaveRow}>
                <div className={styles.leaveLeft}>
                  <div className={styles.leaveTypeIcon}>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <rect x="1" y="2" width="10" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
                      <path d="M4 1v2M8 1v2M1 5h10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div>
                    <p className={styles.leaveName}>{l.leave_type}</p>
                    <p className={styles.leaveMeta}>{fmtDate(l.start_date)} → {fmtDate(l.end_date)} · {l.days_count}d</p>
                  </div>
                </div>
                <LeaveStatusBadge status={l.status} />
              </Link>
            ))}
        </SectionCard>
      </div>
    </div>
  );
}

// ── Shared header ─────────────────────────────────────────────────────────────
function Header({ user, sub, rolePill }) {
  return (
    <div className={styles.pageHeader}>
      <div>
        <h1 className={styles.pageTitle}>{greeting()}, {firstName(user?.email)}</h1>
        <p className={styles.pageSubtitle}>{sub}</p>
      </div>
      <div className={styles.headerRight}>
        <span className={styles.rolePill} style={rolePill?.style}>{rolePill?.label}</span>
        <span className={styles.datePill}>{todayStr()}</span>
      </div>
    </div>
  );
}

