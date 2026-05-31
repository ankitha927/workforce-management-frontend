import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  getEmployeeAPI, createEmployeeAPI, updateEmployeeAPI,
  getDepartmentsAPI, getDesignationsAPI, getEmployeesAPI,
  getUnlinkedUsersAPI,
} from '../../api/resources';
import styles from './EmployeeForm.module.css';

const EMPTY = {
  user_id: '', name: '', phone: '',
  department_id: '', designation_id: '',
  manager_id: '', join_date: '',
};

export default function EmployeeForm() {
  const { id }   = useParams();
  const isEdit   = Boolean(id);
  const navigate = useNavigate();

  const [form,          setForm]          = useState(EMPTY);
  const [depts,         setDepts]         = useState([]);
  const [desigs,        setDesigs]        = useState([]);
  const [managers,      setManagers]      = useState([]);
  const [unlinkedUsers, setUnlinkedUsers] = useState([]);   // 👈 added
  const [loading,       setLoading]       = useState(isEdit);
  const [saving,        setSaving]        = useState(false);
  const [errors,        setErrors]        = useState({});
  const [serverErr,     setServerErr]     = useState('');

  // Load lookup data
  useEffect(() => {
    Promise.all([
      getDepartmentsAPI(),
      getDesignationsAPI(),
      getEmployeesAPI({ limit: 200, status: 'Active' }),
      getUnlinkedUsersAPI(),   // 👈 added
    ]).then(([d, dg, emp, users]) => {
      setDepts(d.data?.departments      || d.data    || []);
      setDesigs(dg.data?.designations   || dg.data   || []);
      setManagers(emp.data?.employees   || emp.data  || []);
      setUnlinkedUsers(users.data?.users || []);             // 👈 added
    }).catch(() => {});
  }, []);

  // Load employee data in edit mode
  useEffect(() => {
    if (!isEdit) return;
    getEmployeeAPI(id)
      .then(r => {
        const e = r.data?.employee || r.data;
        setForm({
          user_id:        e.user_id        || '',
          name:           e.name           || '',
          phone:          e.phone          || '',
          department_id:  e.department_id  || '',
          designation_id: e.designation_id || '',
          manager_id:     e.manager_id     || '',
          join_date:      e.join_date ? e.join_date.slice(0, 10) : '',
        });
      })
      .catch(() => setServerErr('Failed to load employee data.'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));
    setServerErr('');
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    if (!isEdit && !form.user_id) errs.user_id = 'Please select a user account.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setSaving(true);
    setServerErr('');

    const payload = {
      ...form,
      user_id:        form.user_id        || undefined,
      department_id:  form.department_id  || undefined,
      designation_id: form.designation_id || undefined,
      manager_id:     form.manager_id     || undefined,
      join_date:      form.join_date      || undefined,
      phone:          form.phone          || undefined,
    };

    try {
      if (isEdit) {
        await updateEmployeeAPI(id, payload);
      } else {
        await createEmployeeAPI(payload);
      }
      navigate('/employees');
    } catch (err) {
      setServerErr(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className={styles.center}><div className={styles.spinner} /></div>
  );

  const filteredDesigs = form.department_id
    ? desigs.filter(d => !d.department_id || String(d.department_id) === String(form.department_id))
    : desigs;

  return (
    <div>
      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <Link to="/employees" className={styles.breadLink}>Employees</Link>
        <span className={styles.breadSep}>/</span>
        {isEdit && (
          <>
            <Link to={`/employees/${id}`} className={styles.breadLink}>Profile</Link>
            <span className={styles.breadSep}>/</span>
          </>
        )}
        <span className={styles.breadCurrent}>{isEdit ? 'Edit' : 'Add employee'}</span>
      </div>

      <div className={styles.formCard}>
        <h1 className={styles.formTitle}>{isEdit ? 'Edit employee' : 'Add new employee'}</h1>
        <p className={styles.formSub}>
          {isEdit
            ? 'Update employee profile information.'
            : 'Fill in the details to create a new employee record.'}
        </p>

        {serverErr && <div className={styles.serverErr}>{serverErr}</div>}

        <form onSubmit={handleSubmit} noValidate>

          <div className={styles.sectionLabel}>Basic information</div>
          <div className={styles.grid2}>
            <Field label="Full name" required error={errors.name}>
              <input name="name" value={form.name} onChange={handleChange}
                placeholder="Priya Sharma" className={styles.input} />
            </Field>
            <Field label="Phone number" error={errors.phone}>
              <input name="phone" value={form.phone} onChange={handleChange}
                placeholder="+91 98765 43210" className={styles.input} />
            </Field>
          </div>

          <div className={styles.grid2}>
            <Field label="Join date" error={errors.join_date}>
              <input name="join_date" type="date" value={form.join_date}
                onChange={handleChange} className={styles.input} />
            </Field>

            {/* 👇 Clean dropdown replacing the raw number input */}
            {!isEdit && (
              <Field label="User account" required error={errors.user_id}
                hint="Select the login account for this employee">
                <select name="user_id" value={form.user_id}
                  onChange={handleChange} className={styles.select}>
                  <option value="">Select user account</option>
                  {unlinkedUsers.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.email}{u.role_name ? ` — ${u.role_name}` : ''}
                    </option>
                  ))}
                </select>
              </Field>
            )}
          </div>

          <div className={styles.sectionLabel} style={{ marginTop: 24 }}>Organisation</div>
          <div className={styles.grid2}>
            <Field label="Department" error={errors.department_id}>
              <select name="department_id" value={form.department_id}
                onChange={handleChange} className={styles.select}>
                <option value="">Select department</option>
                {depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
            <Field label="Designation" error={errors.designation_id}>
              <select name="designation_id" value={form.designation_id}
                onChange={handleChange} className={styles.select}>
                <option value="">Select designation</option>
                {filteredDesigs.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}
              </select>
            </Field>
          </div>

          <Field label="Reporting manager" error={errors.manager_id}>
            <select name="manager_id" value={form.manager_id}
              onChange={handleChange} className={styles.select}>
              <option value="">No manager</option>
              {managers
                .filter(m => String(m.id) !== String(id))
                .map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}{m.department ? ` — ${m.department}` : ''}
                  </option>
                ))}
            </select>
          </Field>

          <div className={styles.formActions}>
            <Link to={isEdit ? `/employees/${id}` : '/employees'} className={styles.cancelBtn}>
              Cancel
            </Link>
            <button type="submit" className={styles.saveBtn} disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create employee'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

function Field({ label, required, error, hint, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label}{required && <span className={styles.req}> *</span>}
      </label>
      {children}
      {hint  && <p className={styles.hint}>{hint}</p>}
      {error && <p className={styles.fieldErr}>{error}</p>}
    </div>
  );
}