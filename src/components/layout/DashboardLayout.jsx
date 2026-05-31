// import { useState } from 'react';
// import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';
// import styles from './DashboardLayout.module.css';

// const navItems = [
//   {
//     key: 'dashboard', label: 'Dashboard', to: '/dashboard',
//     icon: (
//       <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
//         <rect x="1" y="1" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
//         <rect x="10" y="1" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
//         <rect x="1" y="10" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
//         <rect x="10" y="10" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
//       </svg>
//     ),
//   },
//   {
//     key: 'employees', label: 'Employees', to: '/employees',
//     roles: ['admin', 'hr_manager', 'HR Manager'],
//     icon: (
//       <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
//         <circle cx="7" cy="6" r="3.5" stroke="currentColor" strokeWidth="1.3"/>
//         <path d="M1 16c0-3.31 2.69-6 6-6s6 2.69 6 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
//         <path d="M13 9l1.5 1.5L17 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
//       </svg>
//     ),
//   },
//   {
//     key: 'leaves', label: 'Leaves', to: '/leaves',
//     icon: (
//       <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
//         <rect x="2" y="3" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.3"/>
//         <path d="M6 1v4M12 1v4M2 8h14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
//       </svg>
//     ),
//   },
//   {
//     key: 'departments', label: 'Departments', to: '/departments',
//     roles: ['admin', 'hr_manager', 'HR Manager'],
//     icon: (
//       <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
//         <rect x="6" y="1" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="1.3"/>
//         <rect x="1" y="13" width="5" height="4" rx="1" stroke="currentColor" strokeWidth="1.3"/>
//         <rect x="12" y="13" width="5" height="4" rx="1" stroke="currentColor" strokeWidth="1.3"/>
//         <path d="M9 5v4M4 13v-2h10v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
//       </svg>
//     ),
//   },
// ];

// function getInitials(email = '') {
//   const parts = email.split('@')[0].split(/[._-]/);
//   return parts.slice(0, 2).map(p => p[0]?.toUpperCase()).join('') || 'U';
// }

// export default function DashboardLayout() {
//   const { user, logout, hasRole } = useAuth();
//   const location = useLocation();
//   const navigate = useNavigate();
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   const visibleNav = navItems.filter(item =>
//     !item.roles || hasRole(...item.roles)
//   );

//   const handleLogout = () => {
//     logout();
//     navigate('/login');
//   };

//   const initials = getInitials(user?.email);

//   return (
//     <div className={styles.shell}>
//       {/* Sidebar */}
//       <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
//         <div className={styles.sidebarTop}>
//           <div className={styles.logo}>
//             <div className={styles.logoIcon}>
//               <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                 <rect x="1" y="1" width="6" height="6" rx="1.5" fill="#3b82f6"/>
//                 <rect x="9" y="1" width="6" height="6" rx="1.5" fill="#06b6d4" opacity="0.6"/>
//                 <rect x="1" y="9" width="6" height="6" rx="1.5" fill="#06b6d4" opacity="0.6"/>
//                 <rect x="9" y="9" width="6" height="6" rx="1.5" fill="#3b82f6" opacity="0.35"/>
//               </svg>
//             </div>
//             <span className={styles.logoText}>WorkForce</span>
//           </div>

//           <nav className={styles.nav}>
//             {visibleNav.map(item => {
//               const isActive = location.pathname.startsWith(item.to);
//               return (
//                 <Link
//                   key={item.key}
//                   to={item.to}
//                   className={`${styles.navItem} ${isActive ? styles.navActive : ''}`}
//                   title={item.label}
//                 >
//                   <span className={styles.navIcon}>{item.icon}</span>
//                   <span className={styles.navLabel}>{item.label}</span>
//                 </Link>
//               );
//             })}
//           </nav>
//         </div>

//         <div className={styles.sidebarBottom}>
//           <div className={styles.userCard}>
//             <div className={styles.avatar}>{initials}</div>
//             <div className={styles.userInfo}>
//               <span className={styles.userEmail}>{user?.email}</span>
//               <span className={styles.userRole}>{user?.role}</span>
//             </div>
//           </div>
//           <button className={styles.logoutBtn} onClick={handleLogout} title="Sign out">
//             <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//               <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 11l3-3-3-3M13 8H6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
//             </svg>
//             Sign out
//           </button>
//         </div>
//       </aside>

//       {/* Main */}
//       <div className={styles.main}>
//         {/* Topbar */}
//         <header className={styles.topbar}>
//           <button
//             className={styles.menuBtn}
//             onClick={() => setSidebarOpen(v => !v)}
//             aria-label="Toggle menu"
//           >
//             <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
//               <path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
//             </svg>
//           </button>
//           <div className={styles.topbarRight}>
//             <span className={styles.roleBadge}>{user?.role}</span>
//             <div className={styles.topbarAvatar}>{initials}</div>
//           </div>
//         </header>

//         {/* Page content */}
//         <main className={styles.content}>
//           <Outlet />
//         </main>
//       </div>
//     </div>
//   );
// }

import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './DashboardLayout.module.css';

const navItems = [
  {
    key: 'dashboard', label: 'Dashboard', to: '/dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="1" y="1" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="10" y="1" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="1" y="10" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="10" y="10" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
      </svg>
    ),
  },
  {
    key: 'employees', label: 'Employees', to: '/employees',
    roles: ['Super Admin', 'HR Manager'], // ✅ fixed
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <circle cx="7" cy="6" r="3.5" stroke="currentColor" strokeWidth="1.3"/>
        <path d="M1 16c0-3.31 2.69-6 6-6s6 2.69 6 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
        <path d="M13 9l1.5 1.5L17 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  {
    key: 'leaves', label: 'Leaves', to: '/leaves',
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="2" y="3" width="14" height="13" rx="2" stroke="currentColor" strokeWidth="1.3"/>
        <path d="M6 1v4M12 1v4M2 8h14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    key: 'departments', label: 'Departments', to: '/departments',
    roles: ['Super Admin', 'HR Manager'], // ✅ fixed
    icon: (
      <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
        <rect x="6" y="1" width="6" height="4" rx="1" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="1" y="13" width="5" height="4" rx="1" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="12" y="13" width="5" height="4" rx="1" stroke="currentColor" strokeWidth="1.3"/>
        <path d="M9 5v4M4 13v-2h10v2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      </svg>
    ),
  },
];

function getInitials(email = '') {
  const parts = email.split('@')[0].split(/[._-]/);
  return parts.slice(0, 2).map(p => p[0]?.toUpperCase()).join('') || 'U';
}

export default function DashboardLayout() {
  const { user, logout, hasRole, loading, token, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // ✅ Guard: don't render layout until auth is fully resolved
  if (loading || (token && !isAuthenticated)) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: '#0b0f1a'
      }}>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          border: '2px solid #1e2a3a', borderTopColor: '#3b82f6',
          animation: 'spin 0.8s linear infinite'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const visibleNav = navItems.filter(item =>
    !item.roles || hasRole(...item.roles)
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const initials = getInitials(user?.email);

  return (
    <div className={styles.shell}>
      {/* Sidebar */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.sidebarTop}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="1" width="6" height="6" rx="1.5" fill="#3b82f6"/>
                <rect x="9" y="1" width="6" height="6" rx="1.5" fill="#06b6d4" opacity="0.6"/>
                <rect x="1" y="9" width="6" height="6" rx="1.5" fill="#06b6d4" opacity="0.6"/>
                <rect x="9" y="9" width="6" height="6" rx="1.5" fill="#3b82f6" opacity="0.35"/>
              </svg>
            </div>
            <span className={styles.logoText}>WorkForce</span>
          </div>

          <nav className={styles.nav}>
            {visibleNav.map(item => {
              const isActive = location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.key}
                  to={item.to}
                  className={`${styles.navItem} ${isActive ? styles.navActive : ''}`}
                  title={item.label}
                >
                  <span className={styles.navIcon}>{item.icon}</span>
                  <span className={styles.navLabel}>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={styles.sidebarBottom}>
          <div className={styles.userCard}>
            <div className={styles.avatar}>{initials}</div>
            <div className={styles.userInfo}>
              <span className={styles.userEmail}>{user?.email}</span>
              <span className={styles.userRole}>{user?.role}</span>
            </div>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout} title="Sign out">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 11l3-3-3-3M13 8H6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className={styles.main}>
        {/* Topbar */}
        <header className={styles.topbar}>
          <button
            className={styles.menuBtn}
            onClick={() => setSidebarOpen(v => !v)}
            aria-label="Toggle menu"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M2 4h14M2 9h14M2 14h14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
          </button>
          <div className={styles.topbarRight}>
            <span className={styles.roleBadge}>{user?.role}</span>
            <div className={styles.topbarAvatar}>{initials}</div>
          </div>
        </header>

        {/* Page content */}
        <main className={styles.content}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}