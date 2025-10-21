import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  TextField,
  Button,
  Card,
  CardContent,
  Grid,
  Alert,
} from '@mui/material';
import { Save, ArrowBack } from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { patientService } from '../../services/patientService';
import { toast } from 'react-toastify';
import { useNavigate, useLocation } from 'react-router-dom';
import { format } from 'date-fns';

const CreateMedicalRecord = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const appointment = location.state?.appointment;

  const [form, setForm] = useState({
    patientId: appointment?.patientId || '',
    appointmentId: appointment?.id || '',
    recordDate: format(new Date(), 'yyyy-MM-dd'),
    symptoms: '',
    diagnosis: '',
    bloodPressure: '',
    temperature: '',
    weight: '',
    notes: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!form.patientId || !form.recordDate) {
      toast.error('Patient ID and Record Date are required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      // Normalize IDs: appointment object can have different shapes depending on source
      const appointmentObj = appointment || {};
      const derivedPatientId = form.patientId || appointmentObj.patientId || appointmentObj.patient?.id || appointmentObj.patientId;
      const rawAppointmentId = form.appointmentId || appointmentObj.id || appointmentObj.appointmentId;

      if (!user || !user.id) {
        toast.error('Doctor not authenticated. Please login again.');
        setLoading(false);
        return;
      }

      const payload = {
        patientId: Number(derivedPatientId),
        doctorId: Number(user.id),
        recordDate: form.recordDate,
        symptoms: form.symptoms || undefined,
        diagnosis: form.diagnosis || undefined,
        bloodPressure: form.bloodPressure || undefined,
        temperature: form.temperature || undefined,
        weight: form.weight || undefined,
        notes: form.notes || undefined,
      };

      const appointmentIdNum = rawAppointmentId ? Number(rawAppointmentId) : undefined;
      if (appointmentIdNum && !Number.isNaN(appointmentIdNum)) payload.appointmentId = appointmentIdNum;

      console.debug('CreateMedicalRecord payload', payload);

      try {
        await patientService.createMedicalRecord(payload);
      } catch (err) {
        const serverMsg = err?.response?.data || err?.response?.data?.message;
        if (serverMsg === 'Appointment not found') {
          console.warn('Appointment not found, retrying without appointmentId');
          const payloadNoApt = { ...payload };
          delete payloadNoApt.appointmentId;
          await patientService.createMedicalRecord(payloadNoApt);
          toast.info('Created medical record without linking to an appointment');
        } else {
          throw err;
        }
      }
      toast.success('Medical record created successfully! 📄');
      navigate('/doctor/appointments');
    } catch (error) {
      console.error('Create medical record error:', error);
      const msg = error.response?.data?.message || error.response?.data || error.message || 'Failed to create medical record';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/doctor/appointments')}
          sx={{ mb: 2 }}
        >
          Back to Appointments
        </Button>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Create Medical Record 📋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Document patient consultation and diagnosis
        </Typography>
      </Box>

      {appointment && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Creating record for: <strong>{appointment.patientName}</strong> •
          Appointment on{' '}
          {format(new Date(appointment.appointmentTime), 'MMM dd, yyyy')}
        </Alert>
      )}

      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box component="form" onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              {/* Patient & Appointment Info */}
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  label="Patient ID"
                  name="patientId"
                  type="number"
                  value={form.patientId}
                  onChange={handleChange}
                  disabled={!!appointment}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Appointment ID"
                  name="appointmentId"
                  type="number"
                  value={form.appointmentId}
                  onChange={handleChange}
                  disabled={!!appointment}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  type="date"
                  label="Record Date"
                  name="recordDate"
                  value={form.recordDate}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              {/* Medical Information */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Medical Information
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Symptoms"
                  name="symptoms"
                  value={form.symptoms}
                  onChange={handleChange}
                  placeholder="Describe patient's reported symptoms..."
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Diagnosis"
                  name="diagnosis"
                  value={form.diagnosis}
                  onChange={handleChange}
                  placeholder="Enter your diagnosis..."
                />
              </Grid>

              {/* Vital Signs */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Vital Signs
                </Typography>
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Blood Pressure"
                  name="bloodPressure"
                  value={form.bloodPressure}
                  onChange={handleChange}
                  placeholder="120/80"
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Temperature"
                  name="temperature"
                  value={form.temperature}
                  onChange={handleChange}
                  placeholder="98.6°F"
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Weight"
                  name="weight"
                  value={form.weight}
                  onChange={handleChange}
                  placeholder="70 kg"
                />
              </Grid>

              {/* Additional Notes */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Doctor's Notes"
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Additional observations, recommendations, or follow-up instructions..."
                />
              </Grid>

              {/* Submit Button */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 2 }}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/doctor/appointments')}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    startIcon={<Save />}
                    disabled={loading}
                    sx={{
                      px: 4,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    }}
                  >
                    {loading ? 'Saving...' : 'Save Medical Record'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default CreateMedicalRecord;
