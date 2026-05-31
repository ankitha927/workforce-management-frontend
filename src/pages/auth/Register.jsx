import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerAPI } from '../../api/auth';
import styles from './Register.module.css';

const EyeIcon = ({ open }) => open ? (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.3"/>
    <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.3"/>
  </svg>
) : (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
    <path d="M1 1l14 14M6.5 6.6A2 2 0 0010 10M4 4.2C2.3 5.3 1 8 1 8s2.5 5 7 5c1.4 0 2.7-.4 3.8-1M7 3.1c.3-.1.7-.1 1-.1 4.5 0 7 5 7 5s-.7 1.4-1.8 2.7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
  </svg>
);

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

function validatePassword(pw) {
  return {
    length: pw.length >= 8,
    upper:  /[A-Z]/.test(pw),
    number: /[0-9]/.test(pw),
  };
}

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPass,    setShowPass]    = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [success,     setSuccess]     = useState(false);

  const pwChecks = validatePassword(form.password);
  const pwValid  = Object.values(pwChecks).every(Boolean);

  const handleChange = (e) => {
    setError('');
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim()) return setError('Email is required.');
    if (!pwValid)            return setError('Password does not meet requirements.');
    if (form.password !== form.confirmPassword)
                             return setError('Passwords do not match.');

    setLoading(true);
    try {
      await registerAPI({
        email:    form.email.trim(),
        password: form.password,
        // ✅ no role_id sent — backend always assigns Employee
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <div className={styles.successWrap}>
            <div className={styles.successIcon}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <circle cx="14" cy="14" r="12" stroke="#34d399" strokeWidth="1.5"/>
                <path d="M8 14l4 4 8-8" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className={styles.successTitle}>Account created!</h2>
            <p className={styles.successSub}>Redirecting you to login...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>

        {/* Brand */}
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <rect x="1" y="1" width="8" height="8" rx="2" fill="#3b82f6"/>
              <rect x="11" y="1" width="8" height="8" rx="2" fill="#06b6d4" opacity="0.65"/>
              <rect x="1" y="11" width="8" height="8" rx="2" fill="#06b6d4" opacity="0.65"/>
              <rect x="11" y="11" width="8" height="8" rx="2" fill="#3b82f6" opacity="0.35"/>
            </svg>
          </div>
          <div>
            <div className={styles.brandName}>WorkForce</div>
            <div className={styles.brandSub}>Management System</div>
          </div>
        </div>

        <h1 className={styles.heading}>Create account</h1>
        <p className={styles.subheading}>Register a new user for your organisation</p>

        {/* Error */}
        {error && (
          <div className={styles.errorBar} role="alert">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="6" stroke="#f87171" strokeWidth="1.2"/>
              <path d="M7 4v3.5M7 9.5v.5" stroke="#f87171" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>

          {/* Email */}
          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>Email address</label>
            <input
              id="email" name="email" type="email"
              autoComplete="email" autoFocus
              placeholder="user@company.com"
              value={form.email}
              onChange={handleChange}
              className={styles.input}
              disabled={loading}
            />
          </div>

          {/* ✅ No role dropdown — removed entirely */}

          {/* Password */}
          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>Password</label>
            <div className={styles.inputWrap}>
              <input
                id="password" name="password"
                type={showPass ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                value={form.password}
                onChange={handleChange}
                className={`${styles.input} ${styles.inputWithIcon}`}
                disabled={loading}
              />
              <button type="button" className={styles.eyeBtn}
                onClick={() => setShowPass(v => !v)} tabIndex={-1}>
                <EyeIcon open={showPass} />
              </button>
            </div>
            {form.password.length > 0 && (
              <div className={styles.pwChecks}>
                <span className={`${styles.pwCheck} ${pwChecks.length ? styles.pwCheckPass : ''}`}>
                  <CheckIcon /> 8+ characters
                </span>
                <span className={`${styles.pwCheck} ${pwChecks.upper ? styles.pwCheckPass : ''}`}>
                  <CheckIcon /> Uppercase letter
                </span>
                <span className={`${styles.pwCheck} ${pwChecks.number ? styles.pwCheckPass : ''}`}>
                  <CheckIcon /> Number
                </span>
              </div>
            )}
          </div>

          {/* Confirm password */}
          <div className={styles.field}>
            <label htmlFor="confirmPassword" className={styles.label}>Confirm password</label>
            <div className={styles.inputWrap}>
              <input
                id="confirmPassword" name="confirmPassword"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={handleChange}
                className={`${styles.input} ${styles.inputWithIcon} ${
                  form.confirmPassword && form.password !== form.confirmPassword
                    ? styles.inputError : ''
                }`}
                disabled={loading}
              />
              <button type="button" className={styles.eyeBtn}
                onClick={() => setShowConfirm(v => !v)} tabIndex={-1}>
                <EyeIcon open={showConfirm} />
              </button>
            </div>
            {form.confirmPassword && form.password !== form.confirmPassword && (
              <p className={styles.matchError}>Passwords do not match</p>
            )}
          </div>

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? (
              <>
                <svg className={styles.spinner} width="16" height="16" viewBox="0 0 16 16">
                  <circle cx="8" cy="8" r="6" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none"/>
                  <path d="M8 2a6 6 0 016 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none"/>
                </svg>
                Creating account...
              </>
            ) : (
              <>
                Create account
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 7h8M8 4l3 3-3 3" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </>
            )}
          </button>
        </form>

        <p className={styles.footerNote}>
          Already have an account?{' '}
          <Link to="/login" className={styles.loginLink}>Sign in</Link>
        </p>
      </div>
      <div className={styles.bgGrid} aria-hidden />
    </div>
  );
}