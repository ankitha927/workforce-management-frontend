// import { Navigate, Outlet, useLocation } from 'react-router-dom';
// import { useAuth } from '../../context/AuthContext';

// // Full-screen spinner shown while token is being validated
// const AuthLoader = () => (
//   <div style={{
//     minHeight: '100vh', display: 'flex', alignItems: 'center',
//     justifyContent: 'center', background: '#0b0f1a'
//   }}>
//     <div style={{
//       width: 36, height: 36, borderRadius: '50%',
//       border: '2px solid #1e2a3a', borderTopColor: '#3b82f6',
//       animation: 'spin 0.8s linear infinite'
//     }} />
//     <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
//   </div>
// );

// // Blocks unauthenticated users → redirects to /login
// export const ProtectedRoute = ({ children }) => {
//   const { isAuthenticated, loading } = useAuth();
//   const location = useLocation();

//   if (loading) return <AuthLoader />;

//   if (!isAuthenticated) {
//     return <Navigate to="/login" state={{ from: location }} replace />;
//   }

//   return children ?? <Outlet />;
// };

// // Blocks users that don't match the allowed roles
// // Usage: <RoleRoute roles={['admin', 'hr_manager']} />
// export const RoleRoute = ({ roles = [], children, fallback = '/unauthorized' }) => {
//   const { isAuthenticated, loading, hasRole } = useAuth();
//   const location = useLocation();

//   if (loading) return <AuthLoader />;

//   if (!isAuthenticated) {
//     return <Navigate to="/login" state={{ from: location }} replace />;
//   }

//   if (roles.length > 0 && !hasRole(...roles)) {
//     return <Navigate to={fallback} replace />;
//   }

//   return children ?? <Outlet />;
// };

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Full-screen spinner shown while token is being validated
const AuthLoader = () => (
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

// Blocks unauthenticated users → redirects to /login
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading, token } = useAuth();
  const location = useLocation();

  // Show loader if still initializing OR if token exists but user not yet hydrated
  if (loading || (token && !isAuthenticated)) return <AuthLoader />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children ?? <Outlet />;
};

// Blocks users that don't match the allowed roles
// Usage: <RoleRoute roles={['Super Admin', 'HR Manager']} />
export const RoleRoute = ({ roles = [], children, fallback = '/unauthorized' }) => {
  const { isAuthenticated, loading, hasRole, token } = useAuth();
  const location = useLocation();

  // Show loader if still initializing OR if token exists but user not yet hydrated
  if (loading || (token && !isAuthenticated)) return <AuthLoader />;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles.length > 0 && !hasRole(...roles)) {
    return <Navigate to={fallback} replace />;
  }

  return children ?? <Outlet />;
};