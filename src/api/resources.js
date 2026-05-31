import api from './axios';

// Employees
export const getEmployeesAPI      = (params)     => api.get('/employees', { params });
export const getEmployeeAPI       = (id)         => api.get(`/employees/${id}`);
export const createEmployeeAPI    = (data)       => api.post('/employees', data);
export const updateEmployeeAPI    = (id, data)   => api.put(`/employees/${id}`, data);
export const deleteEmployeeAPI    = (id)         => api.delete(`/employees/${id}`);
export const toggleStatusAPI      = (id)         => api.patch(`/employees/${id}/toggle-status`);
// In resources.js
// Users
export const getUnlinkedUsersAPI = () => api.get('/users/unlinked');
// returns users who don't have an employee record yet
// Departments
export const getDepartmentsAPI    = ()           => api.get('/departments');
export const getDesignationsAPI   = ()           => api.get('/departments/designations');
export const createDeptAPI        = (data)       => api.post('/departments', data);
export const createDesignationAPI = (data)       => api.post('/departments/designations', data);

// Leaves
export const getLeaveTypesAPI     = ()           => api.get('/leaves/types');
export const getLeaveBalanceAPI   = (empId)      => api.get(`/leaves/balance/${empId}`);
export const initLeaveBalanceAPI  = (empId)      => api.post(`/leaves/balance/init/${empId}`);
export const applyLeaveAPI        = (data)       => api.post('/leaves/apply', data);
export const getAllLeavesAPI       = (params)     => api.get('/leaves', { params });
export const getLeaveByIdAPI      = (id)         => api.get(`/leaves/${id}`);
export const approveLeaveAPI      = (id, data)   => api.patch(`/leaves/${id}/approve`, data);
export const rejectLeaveAPI       = (id, data)   => api.patch(`/leaves/${id}/reject`, data);
export const cancelLeaveAPI       = (id, data)   => api.patch(`/leaves/${id}/cancel`, data);