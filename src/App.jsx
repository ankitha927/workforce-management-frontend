import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, RoleRoute } from './components/layout/ProtectedRoute';

import Login           from './pages/auth/Login';
import Register        from './pages/auth/Register';
import Unauthorized    from './pages/auth/Unauthorized';
import DashboardLayout from './components/layout/DashboardLayout';
import DashboardHome   from './pages/DashboardHome';
import EmployeeList    from './pages/employees/EmployeeList';
import EmployeeProfile from './pages/employees/EmployeeProfile';
import EmployeeForm    from './pages/employees/EmployeeForm';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login"        element={<Login />} />
          <Route path="/register"     element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard"     element={<DashboardHome />} />

              <Route path="/employees"     element={<EmployeeList />} />
              <Route path="/employees/:id" element={<EmployeeProfile />} />

              <Route element={<RoleRoute roles={['Super Admin', 'HR Manager']} />}>
                <Route path="/employees/add"      element={<EmployeeForm />} />
                <Route path="/employees/:id/edit" element={<EmployeeForm />} />
              </Route>

              <Route path="/leaves" element={<div style={{color:'#e2e8f0',padding:'2rem'}}>Leave Management — coming next</div>} />

              <Route element={<RoleRoute roles={['Super Admin', 'HR Manager']} />}>
                <Route path="/departments" element={<div style={{color:'#e2e8f0',padding:'2rem'}}>Departments — coming next</div>} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}