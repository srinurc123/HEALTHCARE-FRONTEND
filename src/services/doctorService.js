import api from './api';

const unwrapArray = (response) => {
  const payload = response?.data ?? response;
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.data)) return payload.data;
  if (payload && typeof payload === 'object') {
    for (const key of Object.keys(payload)) {
      if (Array.isArray(payload[key])) return payload[key];
    }
  }
  return [];
};

export const doctorService = {
  // Use public `/doctors` for patients; fallback to admin only if absolutely necessary, catch access errors gracefully
  getAllDoctors: async () => {
    try {
      const response = await api.get('/doctors');
      let doctorsArr = unwrapArray(response);

      if (doctorsArr.length) {
        return doctorsArr.map((doc) => ({
          id: doc.id ?? doc.doctorId ?? null,
          firstName: doc.firstName ?? doc.first_name ?? doc.name ?? '',
          lastName: doc.lastName ?? doc.last_name ?? '',
          specialization: doc.specialization ?? doc.field ?? null,
          raw: doc,
        }));
      }

      // If empty, only try admin endpoint when logged-in user is ADMIN
      let user = null;
      try {
        user = JSON.parse(localStorage.getItem('user'));
      } catch (e) {
        user = null;
      }

      if (!user || user.role !== 'ADMIN') {
        console.debug('/doctors returned empty and current user is not ADMIN — skipping /admin/doctors fallback');
        return [];
      }

      console.debug('Primary /doctors empty and user is ADMIN, trying /admin/doctors...');
      const adminResp = await api.get('/admin/doctors');
      doctorsArr = unwrapArray(adminResp);
      if (!doctorsArr.length) return [];

      return doctorsArr.map((doc) => ({
        id: doc.id ?? doc.doctorId ?? null,
        firstName: doc.firstName ?? doc.first_name ?? doc.name ?? '',
        lastName: doc.lastName ?? doc.last_name ?? '',
        specialization: doc.specialization ?? doc.field ?? null,
        raw: doc,
      }));
    } catch (error) {
      console.warn('Error fetching doctors list:', error?.response?.data || error.message);
      return [];
    }
  },

  getDoctorById: async (id) => {
    const response = await api.get(`/doctors/${id}`);
    return response.data;
  },

  searchBySpecialization: async (spec) => {
    const response = await api.get('/doctors/search', { params: { specialization: spec } });
    return unwrapArray(response);
  },

  getDoctorAvailability: async (doctorId, date) => {
    // Backend expects an ISO local date-time (e.g. 2025-10-21T00:00:00).
    // If caller passed a date-only string (yyyy-mm-dd) normalize it here.
    let paramDate = date;
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      paramDate = `${date}T00:00:00`;
    }
    const response = await api.get(`/availability/doctor/${doctorId}`, { params: { date: paramDate } });
    return unwrapArray(response);
  },
};
