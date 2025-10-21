import api from './api';

export const adminService = {
  getDashboardStats: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },
  getAllPatients: async () => {
    const response = await api.get('/admin/patients');
    return response.data;
  },
  getAllDoctors: async () => {
    const response = await api.get('/admin/doctors');
    return response.data;
  },
  deleteUser: async (role, userId) => {
    const endpoint = role === 'PATIENT' ? `/admin/patients/${userId}` : `/admin/doctors/${userId}`;
    await api.delete(endpoint);
  },
};
