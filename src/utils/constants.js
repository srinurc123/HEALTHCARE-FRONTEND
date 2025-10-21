// src/utils/constants.js
export const API_BASE_URL = 'https://healthcare-backend-production-177b.up.railway.app/api/v1';
// For local testing only, you might use the following (but leave commented in production):
// export const API_BASE_URL = 'http://localhost:8080/api/v1';

export const ROLES = {
  PATIENT: 'PATIENT',
  DOCTOR: 'DOCTOR',
  ADMIN: 'ADMIN',
};

export const APPOINTMENT_STATUS = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
  NO_SHOW: 'NO_SHOW',
};

export const SPECIALIZATIONS = [
  'General Medicine',
  'Cardiology',
  'Neurology',
  'Orthopedics',
  'Pediatrics',
  'Dermatology',
  'Psychiatry',
  'Ophthalmology',
  'ENT',
  'Gynecology',
];

export const STATUS_COLORS = {
  PENDING: '#f59e0b',      // Warm Orange
  CONFIRMED: '#10b981',    // Fresh Green
  CANCELLED: '#ef4444',    // Modern Red
  COMPLETED: '#3b82f6',    // Bright Blue
  NO_SHOW: '#6b7280',      // Gray
};

export const SPECIALIZATION_COLORS = {
  'General Medicine': '#6366f1',
  'Cardiology': '#ef4444',
  'Neurology': '#8b5cf6',
  'Orthopedics': '#3b82f6',
  'Pediatrics': '#10b981',
  'Dermatology': '#f59e0b',
  'Psychiatry': '#ec4899',
  'Ophthalmology': '#06b6d4',
  'ENT': '#14b8a6',
  'Gynecology': '#a855f7',
};
