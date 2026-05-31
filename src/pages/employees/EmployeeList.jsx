import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  getEmployeesAPI,
  getDepartmentsAPI,
  toggleStatusAPI,
  deleteEmployeeAPI,
} from '../../api/resources';
import styles from './EmployeeList.module.css';

// ── helpers ───────────────────────────────────────────────────────────────────
function initials(name = '') {
  return (name || '?').split(' ').slice(0, 2).map(p => p[0]?.toUpperCase()).join('');
}
function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ── sub-components ────────────────────────────────────────────────────────────
function StatusBadge({ status }) {
  return (
    <span className={`${styles.badge} ${status === 'Active' ? styles.badgeActive : styles.badgeInactive}`}>
      {status}
    </span>
  );
}

function ConfirmModal({ message, onConfirm, onCancel, loading }) {
  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalIcon}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="#f87171" strokeWidth="1.5"/>
            <path d="M12 7v5M12 15v1" stroke="#f87171" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <p className={styles.modalMsg}>{message}</p>
        <div className={styles.modalActions}>
          <button className={styles.btnCancel} onClick={onCancel} disabled={loading}>Cancel</button>
          <button className={styles.btnDanger} onClick={onConfirm} disabled={loading}>
            {loading ? 'Deleting...' : 'Yes, delete'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── main component ────────────────────────────────────────────────────────────
export default function EmployeeList() {
  const { isAdmin, isHR } = useAuth();
  const navigate = useNavigate();

  const [employees,   setEmployees]   = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState('');

  // filters
  const [search,     setSearch]     = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page,       setPage]       = useState(1);
  const limit = 10;

  // actions
  const [toggling,   setToggling]   = useState(null); // employee id being toggled
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting,   setDeleting]   = useState(false);
  const [toast,      setToast]      = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit };
      if (search)      params.search      = search;
      if (deptFilter)  params.department_id = deptFilter;
      if (statusFilter) params.status     = statusFilter;
      const res = await getEmployeesAPI(params);
      setEmployees(res.data?.employees || res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, [search, deptFilter, statusFilter, page]);

  useEffect(() => {
    getDepartmentsAPI()
      .then(r => setDepartments(r.data?.departments || r.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(loadEmployees, 300);
    return () => clearTimeout(t);
  }, [loadEmployees]);

  const handleToggle = async (emp) => {
    setToggling(emp.id);
    try {
      const res = await toggleStatusAPI(emp.id);
      const newStatus = res.data?.employee?.status || (emp.status === 'Active' ? 'Inactive' : 'Active');
      setEmployees(prev => prev.map(e => e.id === emp.id ? { ...e, status: newStatus } : e));
      showToast(`${emp.name} marked as ${newStatus}`);
    } catch {
      showToast('Failed to toggle status.');
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployeeAPI(deleteTarget.id);
      setEmployees(prev => prev.filter(e => e.id !== deleteTarget.id));
      showToast(`${deleteTarget.name} deleted.`);
      setDeleteTarget(null);
    } catch {
      showToast('Failed to delete employee.');
    } finally {
      setDeleting(false);
    }
  };

  const canEdit = isAdmin || isHR;

  return (
    <div>
      {/* Toast */}
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* Delete confirm */}
      {deleteTarget && (
        <ConfirmModal
          message={`Delete "${deleteTarget.name}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      {/* Page header */}
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Employees</h1>
          <p className={styles.pageSubtitle}>Manage your organisation's workforce</p>
        </div>
        {canEdit && (
          <Link to="/employees/add" className={styles.addBtn}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1v12M1 7h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
            </svg>
            Add employee
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.searchWrap}>
          <svg className={styles.searchIcon} width="14" height="14" viewBox="0 0 14 14" fill="none">
            <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M9.5 9.5l3 3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          <input
            className={styles.searchInput}
            placeholder="Search by name..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className={styles.filterSelect}
          value={deptFilter}
          onChange={e => { setDeptFilter(e.target.value); setPage(1); }}
        >
          <option value="">All departments</option>
          {departments.map(d => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <select
          className={styles.filterSelect}
          value={statusFilter}
          onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
        {(search || deptFilter || statusFilter) && (
          <button className={styles.clearBtn} onClick={() => { setSearch(''); setDeptFilter(''); setStatusFilter(''); setPage(1); }}>
            Clear
          </button>
        )}
      </div>

      {/* Error */}
      {error && <div className={styles.errorBar}>{error}</div>}

      {/* Table */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Manager</th>
              <th>Joined</th>
              <th>Status</th>
              {canEdit && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={canEdit ? 7 : 6} className={styles.loadingCell}>
                <div className={styles.spinner} />
              </td></tr>
            ) : employees.length === 0 ? (
              <tr><td colSpan={canEdit ? 7 : 6} className={styles.emptyCell}>
                No employees found.
              </td></tr>
            ) : employees.map(emp => (
              <tr key={emp.id} className={styles.tableRow}>
                <td>
                  <div className={styles.empCell}>
                    <div className={styles.avatar}>{initials(emp.name)}</div>
                    <div>
                      <Link to={`/employees/${emp.id}`} className={styles.empName}>{emp.name}</Link>
                      <div className={styles.empEmail}>{emp.email}</div>
                    </div>
                  </div>
                </td>
                <td className={styles.cell}>{emp.department || '—'}</td>
                <td className={styles.cell}>{emp.designation || '—'}</td>
                <td className={styles.cell}>{emp.manager_name || '—'}</td>
                <td className={styles.cell}>{fmtDate(emp.join_date)}</td>
                <td><StatusBadge status={emp.status} /></td>
                {canEdit && (
                  <td>
                    <div className={styles.actions}>
                      {/* Toggle status */}
                      <button
                        className={styles.actionBtn}
                        title={emp.status === 'Active' ? 'Deactivate' : 'Activate'}
                        onClick={() => handleToggle(emp)}
                        disabled={toggling === emp.id}
                      >
                        {toggling === emp.id ? (
                          <div className={styles.miniSpinner} />
                        ) : emp.status === 'Active' ? (
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <circle cx="7" cy="7" r="6" stroke="#f87171" strokeWidth="1.3"/>
                            <path d="M5 5l4 4M9 5l-4 4" stroke="#f87171" strokeWidth="1.3" strokeLinecap="round"/>
                          </svg>
                        ) : (
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <circle cx="7" cy="7" r="6" stroke="#34d399" strokeWidth="1.3"/>
                            <path d="M4 7l2.5 2.5L10 5" stroke="#34d399" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        )}
                      </button>

                      {/* Edit */}
                      <button
                        className={styles.actionBtn}
                        title="Edit"
                        onClick={() => navigate(`/employees/${emp.id}/edit`)}
                      >
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path d="M9.5 2.5l2 2L5 11H3v-2L9.5 2.5z" stroke="#60a5fa" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>

                      {/* Delete — admin only */}
                      {isAdmin && (
                        <button
                          className={styles.actionBtn}
                          title="Delete"
                          onClick={() => setDeleteTarget(emp)}
                        >
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M2 4h10M5 4V3h4v1M5.5 7v4M8.5 7v4M3 4l.7 8h6.6L11 4" stroke="#f87171" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className={styles.pagination}>
        <button
          className={styles.pageBtn}
          disabled={page === 1}
          onClick={() => setPage(p => p - 1)}
        >← Prev</button>
        <span className={styles.pageInfo}>Page {page}</span>
        <button
          className={styles.pageBtn}
          disabled={employees.length < limit}
          onClick={() => setPage(p => p + 1)}
        >Next →</button>
      </div>
    </div>
  );
}