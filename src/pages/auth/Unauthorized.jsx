import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Unauthorized.module.css';

export default function Unauthorized() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.iconWrap}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <circle cx="14" cy="14" r="12" stroke="#f87171" strokeWidth="1.5"/>
            <path d="M14 8v7M14 17.5v1.5" stroke="#f87171" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <h1 className={styles.code}>403</h1>
        <p className={styles.title}>Access denied</p>
        <p className={styles.sub}>
          Your role (<strong>{user?.role}</strong>) doesn't have permission to view this page.
        </p>
        <button className={styles.backBtn} onClick={() => navigate('/dashboard')}>
          Back to dashboard
        </button>
      </div>
    </div>
  );
}