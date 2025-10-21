import React, { useState } from 'react';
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

const CreatePrescription = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const appointment = location.state?.appointment;

  const [form, setForm] = useState({
    patientId: appointment?.patientId || '',
    appointmentId: appointment?.id || '',
    prescriptionDate: format(new Date(), 'yyyy-MM-dd'),
    medications: '',
    dosage: '',
    instructions: '',
    durationDays: '',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!form.patientId || !form.prescriptionDate || !form.medications) {
      toast.error('Patient ID, Date, and Medications are required');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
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
        prescriptionDate: form.prescriptionDate,
        medications: form.medications,
        dosage: form.dosage || undefined,
        instructions: form.instructions || undefined,
        durationDays: form.durationDays ? Number(form.durationDays) : undefined,
      };

      const appointmentIdNum = rawAppointmentId ? Number(rawAppointmentId) : undefined;
      if (appointmentIdNum && !Number.isNaN(appointmentIdNum)) payload.appointmentId = appointmentIdNum;

      console.debug('CreatePrescription payload', payload);

      try {
        await patientService.createPrescription(payload);
      } catch (err) {
        // If backend couldn't find the appointment, retry without appointmentId
        const serverMsg = err?.response?.data || err?.response?.data?.message;
        if (serverMsg === 'Appointment not found') {
          console.warn('Appointment not found, retrying without appointmentId');
          const payloadNoApt = { ...payload };
          delete payloadNoApt.appointmentId;
          await patientService.createPrescription(payloadNoApt);
          toast.info('Created prescription without linking to an appointment');
        } else {
          throw err;
        }
      }
      toast.success('Prescription created successfully! 💊');
      navigate('/doctor/appointments');
    } catch (error) {
      console.error('Create prescription error:', error);
      const msg = error.response?.data?.message || error.response?.data || error.message || 'Failed to create prescription';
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
          Write Prescription 💊
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Create a new prescription for your patient
        </Typography>
      </Box>

      {appointment && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Creating prescription for: <strong>{appointment.patientName}</strong> •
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

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  type="date"
                  label="Prescription Date"
                  name="prescriptionDate"
                  value={form.prescriptionDate}
                  onChange={handleChange}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  required
                  type="number"
                  label="Duration (days)"
                  name="durationDays"
                  value={form.durationDays}
                  onChange={handleChange}
                  placeholder="e.g., 7, 14, 30"
                />
              </Grid>

              {/* Medications */}
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                  Medication Details
                </Typography>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  multiline
                  rows={4}
                  label="Medications"
                  name="medications"
                  value={form.medications}
                  onChange={handleChange}
                  placeholder="List all prescribed medications (one per line)&#10;e.g.,&#10;1. Amoxicillin 500mg&#10;2. Ibuprofen 400mg"
                  helperText="Enter each medication on a new line"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={4}
                  label="Dosage Instructions"
                  name="dosage"
                  value={form.dosage}
                  onChange={handleChange}
                  placeholder="Specify dosage for each medication&#10;e.g.,&#10;1. Amoxicillin: 1 tablet every 8 hours&#10;2. Ibuprofen: 1 tablet every 6 hours as needed"
                  helperText="Be specific about frequency and quantity"
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Additional Instructions"
                  name="instructions"
                  value={form.instructions}
                  onChange={handleChange}
                  placeholder="e.g., Take with food, avoid alcohol, complete full course, etc."
                  helperText="Include any special instructions or warnings"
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
                    {loading ? 'Saving...' : 'Create Prescription'}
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

export default CreatePrescription;
