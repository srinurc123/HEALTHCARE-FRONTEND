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

export const patientService = {
  // --- Medical Records (Crucial for patient view) ---
  getMedicalRecords: async (patientId) => {
    const response = await api.get(`/medical-records/patient/${patientId}`);
    const arr = unwrapArray(response);
    if (!arr.length) {
      console.debug('getMedicalRecords returned empty for patient:', patientId);
      return [];
    }

    return arr.map((r) => ({
      id: r.id,
      recordDate: r.recordDate || r.date || null,
      diagnosis: r.diagnosis,
      symptoms: r.symptoms,
      notes: r.notes,
      bloodPressure: r.bloodPressure,
      temperature: r.temperature,
      weight: r.weight,
      doctor: r.doctor ?? r.doctorDetails ?? null,
      appointmentId: r.appointment?.id ?? r.appointmentId ?? null,
      raw: r,
    }));
  },

  // --- Prescriptions (Crucial for patient view) ---
  getPrescriptions: async (patientId) => {
    const response = await api.get(`/prescriptions/patient/${patientId}`);
    const arr = unwrapArray(response);
    if (!arr.length) {
      console.debug('getPrescriptions returned empty for patient:', patientId);
      return [];
    }

    return arr.map((p) => ({
      id: p.id,
      prescriptionDate: p.prescriptionDate || p.date || null,
      medications: p.medications,
      dosage: p.dosage,
      instructions: p.instructions,
      durationDays: p.durationDays,
      doctor: p.doctor ?? p.doctorDetails ?? null,
      appointmentId: p.appointment?.id ?? p.appointmentId ?? null,
      raw: p,
    }));
  },

  createMedicalRecord: async (recordData) => {
    const storedUser = localStorage.getItem('user');
    const currentUser = storedUser ? JSON.parse(storedUser) : null;
    const defaultDoctorId = currentUser?.id ?? null;

    // Build payload, ensuring IDs are numbers and omitting null/undefined
    const raw = {
      patientId: recordData.patientId ? Number(recordData.patientId) : undefined,
      doctorId: recordData.doctorId ? Number(recordData.doctorId) : (defaultDoctorId ? Number(defaultDoctorId) : undefined),
      appointmentId: recordData.appointmentId ? Number(recordData.appointmentId) : undefined,
      recordDate: recordData.recordDate ? String(recordData.recordDate) : undefined,
      diagnosis: recordData.diagnosis || undefined,
      symptoms: recordData.symptoms || undefined,
      notes: recordData.notes || undefined,
      bloodPressure: recordData.bloodPressure || undefined,
      temperature: recordData.temperature || undefined,
      weight: recordData.weight || undefined,
    };

    const payload = Object.keys(raw).reduce((acc, key) => {
      if (raw[key] !== undefined && raw[key] !== null) acc[key] = raw[key];
      return acc;
    }, {});

    console.debug('POST /medical-records payload', payload);

    try {
      const response = await api.post('/medical-records', payload);
      return response.data;
    } catch (err) {
      console.error('patientService.createMedicalRecord error payload=', payload, err?.response?.data || err.message);
      throw err;
    }
  },

  createPrescription: async (prescriptionData) => {
    const storedUser = localStorage.getItem('user');
    const currentUser = storedUser ? JSON.parse(storedUser) : null;
    const defaultDoctorId = currentUser?.id ?? null;

    const raw = {
      patientId: prescriptionData.patientId ? Number(prescriptionData.patientId) : undefined,
      doctorId: prescriptionData.doctorId ? Number(prescriptionData.doctorId) : (defaultDoctorId ? Number(defaultDoctorId) : undefined),
      appointmentId: prescriptionData.appointmentId ? Number(prescriptionData.appointmentId) : undefined,
      prescriptionDate: prescriptionData.prescriptionDate ? String(prescriptionData.prescriptionDate) : undefined,
      medications: prescriptionData.medications || undefined,
      dosage: prescriptionData.dosage || undefined,
      instructions: prescriptionData.instructions || undefined,
      durationDays: prescriptionData.durationDays ? Number(prescriptionData.durationDays) : undefined,
    };

    const payload = Object.keys(raw).reduce((acc, key) => {
      if (raw[key] !== undefined && raw[key] !== null) acc[key] = raw[key];
      return acc;
    }, {});

    console.debug('POST /prescriptions payload', payload);

    try {
      const response = await api.post('/prescriptions', payload);
      return response.data;
    } catch (err) {
      console.error('patientService.createPrescription error payload=', payload, err?.response?.data || err.message);
      throw err;
    }
  },

  addReview: async (reviewData) => {
    const response = await api.post('/reviews', reviewData);
    return response.data;
  },

  getDoctorReviews: async (doctorId) => {
    const response = await api.get(`/reviews/doctor/${doctorId}`);
    return response.data;
  },

  getDoctorRating: async (doctorId) => {
    const response = await api.get(`/reviews/doctor/${doctorId}/rating`);
    return response.data;
  },
};