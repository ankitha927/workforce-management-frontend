import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Login.module.css';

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

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setError('');
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) {
      setError('Please enter your email and password.');
      return;
    }
    setLoading(true);
    const result = await login(form.email.trim(), form.password);
    setLoading(false);
    if (result.success) {
      navigate(from, { replace: true });
    } else {
      setError(result.message);
    }
  };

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

        <h1 className={styles.heading}>Welcome back</h1>
        <p className={styles.subheading}>Sign in to your account to continue</p>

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
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@company.com"
              value={form.email}
              onChange={handleChange}
              className={styles.input}
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div className={styles.field}>
            <div className={styles.fieldRow}>
              <label htmlFor="password" className={styles.label}>Password</label>
              <Link to="/forgot-password" className={styles.forgotLink} tabIndex={-1}>
                Forgot password?
              </Link>
            </div>
            <div className={styles.inputWrap}>
              <input
                id="password"
                name="password"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                className={`${styles.input} ${styles.inputWithIcon}`}
                disabled={loading}
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPass(v => !v)}
                tabIndex={-1}
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                <EyeIcon open={showPass} />
              </button>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading}
          >
            {loading ? (
              <>
                <svg className={styles.spinner} width="16" height="16" viewBox="0 0 16 16">
                  <circle cx="8" cy="8" r="6" stroke="rgba(255,255,255,0.3)" strokeWidth="2" fill="none"/>
                  <path d="M8 2a6 6 0 016 6" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none"/>
                </svg>
                Signing in...
              </>
            ) : (
              <>
                Sign in
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 7h8M8 4l3 3-3 3" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </>
            )}
          </button>
        </form>

        {/* Footer note */}
        <p className={styles.footerNote}>
  Need an account?{' '}
  <Link to="/register" className={styles.forgotLink}>Register here</Link>
</p>
      </div>

      {/* Decorative background grid */}
      <div className={styles.bgGrid} aria-hidden />
    </div>
  );
}