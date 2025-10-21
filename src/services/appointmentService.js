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

export const appointmentService = {
  bookAppointment: async (patientId, doctorId, time) => {
    const response = await api.post('/appointments/book', null, {
      // Ensure IDs are sent as numbers if the backend expects them
      params: { patientId: Number(patientId), doctorId: Number(doctorId), time },
    });
    return response.data;
  },

  // --- Patient Appointments (Crucial for patient view) ---
  getPatientAppointments: async (patientId) => {
    const response = await api.get(`/appointments/patient/${patientId}`);
    const arr = unwrapArray(response);
    if (!arr.length) {
      console.debug('getPatientAppointments returned empty for patient:', patientId);
      return [];
    }

    return arr.map((a) => ({
      id: a.id,
      appointmentTime: a.appointmentTime || a.appointmentDateTime || null,
      status: a.status,
      patientId: a.patient?.id ?? a.patientId ?? null,
      patientName:
        (a.patient && `${a.patient.firstName || ''} ${a.patient.lastName || ''}`.trim()) ||
        a.patientName ||
        null,
      doctorId: a.doctor?.id ?? a.doctorId ?? null,
      doctorName:
        (a.doctor && `${a.doctor.firstName || ''} ${a.doctor.lastName || ''}`.trim()) ||
        a.doctorName ||
        null,
      specialization: a.doctor?.specialization ?? a.specialization ?? null,
      raw: a,
    }));
  },

  // --- Doctor Appointments ---
  getDoctorAppointments: async (doctorId, from, to) => {
    const response = await api.get(`/appointments/doctor/${doctorId}`, {
      params: { from, to },
    });
    const arr = unwrapArray(response);
    if (!arr.length) {
      console.debug('getDoctorAppointments returned empty for doctor:', doctorId);
      return [];
    }

    return arr.map((a) => ({
      id: a.id,
      appointmentTime: a.appointmentTime || a.appointmentDateTime || null,
      status: a.status,
      patientId: a.patient?.id ?? a.patientId ?? null,
      patientName:
        (a.patient && `${a.patient.firstName || ''} ${a.patient.lastName || ''}`.trim()) ||
        a.patientName ||
        null,
      doctorId: a.doctor?.id ?? a.doctorId ?? null,
      doctorName:
        (a.doctor && `${a.doctor.firstName || ''} ${a.doctor.lastName || ''}`.trim()) ||
        a.doctorName ||
        null,
      specialization: a.doctor?.specialization ?? a.specialization ?? null,
      raw: a,
    }));
  },

  cancelAppointment: async (appointmentId) => {
    const response = await api.put(`/appointments/cancel/${appointmentId}`);
    return response.data;
  },

  completeAppointment: async (appointmentId) => {
    const response = await api.put(`/appointments/${appointmentId}/complete`);
    return response.data;
  },
};