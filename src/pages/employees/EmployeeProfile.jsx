import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getEmployeeAPI, toggleStatusAPI, deleteEmployeeAPI } from '../../api/resources';
import styles from './EmployeeProfile.module.css';

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

function initials(name = '') {
  return (name || '?').split(' ').slice(0, 2).map(p => p[0]?.toUpperCase()).join('');
}

function InfoRow({ label, value }) {
  return (
    <div className={styles.infoRow}>
      <span className={styles.infoLabel}>{label}</span>
      <span className={styles.infoValue}>{value || '—'}</span>
    </div>
  );
}

export default function EmployeeProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin, isHR } = useAuth();

  const [employee, setEmployee] = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [toggling, setToggling] = useState(false);
  const [toast,    setToast]    = useState('');
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const canEdit = isAdmin || isHR;

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    setLoading(true);
    getEmployeeAPI(id)
      .then(r => setEmployee(r.data?.employee || r.data))
      .catch(() => setError('Employee not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleToggle = async () => {
    setToggling(true);
    try {
      const res = await toggleStatusAPI(id);
      const newStatus = res.data?.employee?.status;
      setEmployee(prev => ({ ...prev, status: newStatus }));
      showToast(`Status changed to ${newStatus}`);
    } catch {
      showToast('Failed to toggle status.');
    } finally {
      setToggling(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteEmployeeAPI(id);
      navigate('/employees', { replace: true });
    } catch {
      showToast('Failed to delete employee.');
      setDeleting(false);
      setShowDelete(false);
    }
  };

  if (loading) return (
    <div className={styles.center}>
      <div className={styles.spinner} />
    </div>
  );

  if (error) return (
    <div className={styles.center}>
      <p className={styles.errorText}>{error}</p>
      <Link to="/employees" className={styles.backLink}>← Back to list</Link>
    </div>
  );

  if (!employee) return null;

  return (
    <div>
      {toast && <div className={styles.toast}>{toast}</div>}

      {/* Delete confirm */}
      {showDelete && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <p className={styles.modalMsg}>Delete <strong>{employee.name}</strong>? This cannot be undone.</p>
            <div className={styles.modalActions}>
              <button className={styles.btnCancel} onClick={() => setShowDelete(false)} disabled={deleting}>Cancel</button>
              <button className={styles.btnDanger} onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Yes, delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <Link to="/employees" className={styles.breadLink}>Employees</Link>
        <span className={styles.breadSep}>/</span>
        <span className={styles.breadCurrent}>{employee.name}</span>
      </div>

      {/* Profile header */}
      <div className={styles.profileHeader}>
        <div className={styles.profileLeft}>
          <div className={styles.bigAvatar}>{initials(employee.name)}</div>
          <div>
            <h1 className={styles.empName}>{employee.name}</h1>
            <p className={styles.empDesig}>{employee.designation || 'No designation'}</p>
            <p className={styles.empDept}>{employee.department || 'No department'}</p>
            <span className={`${styles.statusBadge} ${employee.status === 'Active' ? styles.active : styles.inactive}`}>
              {employee.status}
            </span>
          </div>
        </div>

        {canEdit && (
          <div className={styles.headerActions}>
            <button
              className={styles.toggleBtn}
              onClick={handleToggle}
              disabled={toggling}
              style={{ borderColor: employee.status === 'Active' ? '#7f1d1d' : '#0d3a22',
                       color: employee.status === 'Active' ? '#f87171' : '#34d399' }}
            >
              {toggling ? 'Updating...' : employee.status === 'Active' ? 'Deactivate' : 'Activate'}
            </button>
            <Link to={`/employees/${id}/edit`} className={styles.editBtn}>Edit profile</Link>
            {isAdmin && (
              <button className={styles.deleteBtn} onClick={() => setShowDelete(true)}>Delete</button>
            )}
          </div>
        )}
      </div>

      {/* Info sections */}
      <div className={styles.infoGrid}>
        {/* Contact */}
        <div className={styles.infoCard}>
          <h2 className={styles.cardTitle}>Contact information</h2>
          <InfoRow label="Email"   value={employee.email} />
          <InfoRow label="Phone"   value={employee.phone} />
        </div>

        {/* Employment */}
        <div className={styles.infoCard}>
          <h2 className={styles.cardTitle}>Employment details</h2>
          <InfoRow label="Department"  value={employee.department} />
          <InfoRow label="Designation" value={employee.designation} />
          <InfoRow label="Manager"     value={employee.manager_name} />
          <InfoRow label="Joined"      value={fmtDate(employee.join_date)} />
          <InfoRow label="Role"        value={employee.role_name} />
        </div>
      </div>
    </div>
  );
}