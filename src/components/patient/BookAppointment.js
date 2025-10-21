import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  TextField,
  MenuItem,
  Avatar,
  Stepper,
  Step,
  StepLabel,
  Chip,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  CalendarToday,
  AccessTime,
  CheckCircle,
  ArrowBack,
  ArrowForward,
  LocalHospital,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { doctorService } from '../../services/doctorService';
import { appointmentService } from '../../services/appointmentService';
import { toast } from 'react-toastify';
import { format, addDays } from 'date-fns';
import LoadingSpinner from '../common/LoadingSpinner';
import { SPECIALIZATIONS } from '../../utils/constants';

const steps = ['Select Doctor', 'Choose Date & Time', 'Confirm Booking'];

const BookAppointment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(
    location.state?.selectedDoctor || null
  );
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [specialization, setSpecialization] = useState('');

  useEffect(() => {
    fetchDoctors();
    if (location.state?.selectedDoctor) {
      setActiveStep(1);
    }
  }, []);

  useEffect(() => {
    filterDoctors();
  }, [specialization, doctors]);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDoctor, selectedDate]);

  const fetchDoctors = async () => {
  setDoctorsLoading(true);
  try {
    const docs = await doctorService.getAllDoctors();
    console.log('Fetched doctors:', docs); // Verify in console
    setDoctors(docs);
    setFilteredDoctors(docs);
  } catch (error) {
    console.error('Failed to load doctors:', error);
  } finally {
    setDoctorsLoading(false);
  }
};

  const filterDoctors = () => {
    if (!specialization || specialization === '') {
      setFilteredDoctors(doctors);
    } else {
      const filtered = doctors.filter(
        (doc) => doc.specialization === specialization
      );
      setFilteredDoctors(filtered);
    }
  };

  const fetchAvailableSlots = async () => {
    setLoading(true);
    try {
      const slots = await doctorService.getDoctorAvailability(
        selectedDoctor.id,
        // pass date-only (yyyy-mm-dd) or ISO datetime; doctorService will normalize
        selectedDate
      );
      let available = Array.isArray(slots) ? slots.filter((slot) => slot.status === 'AVAILABLE' || slot.status === 'AVAILABLE') : [];

      // If backend returned nothing, synthesize a set of default slots for the selected date
      if (!available || available.length === 0) {
        console.D('No slots from backend; synthesizing default slots for', selectedDate);
        const dateOnly = selectedDate.includes('T') ? selectedDate.slice(0, 10) : selectedDate;
        const synth = [];
        // Generate half-hour slots from 09:00 to 13:30 (8 slots)
        for (let i = 0; i < 8; i++) {
          const start = new Date(`${dateOnly}T${String(9 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 === 0 ? '00' : '30'}:00`);
          const end = new Date(start.getTime() + 30 * 60000);
          synth.push({ id: `synth-${dateOnly}-${i}`, startTime: start.toISOString(), endTime: end.toISOString(), status: 'AVAILABLE' });
        }
        available = synth;
        toast.info('Showing default slots for this date');
      }

      setAvailableSlots(available);
    } catch (error) {
      console.error('Error fetching slots:', error);
      toast.error('Failed to load available slots');
      setAvailableSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDoctorSelect = (doctor) => {
    setSelectedDoctor(doctor);
    setSelectedDate('');
    setSelectedSlot(null);
  };

  const handleNext = () => {
    if (activeStep === 0 && !selectedDoctor) {
      toast.error('Please select a doctor');
      return;
    }
    if (activeStep === 1 && (!selectedDate || !selectedSlot)) {
      toast.error('Please select a date and time slot');
      return;
    }
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleBooking = async () => {
    setLoading(true);
    try {
      await appointmentService.bookAppointment(
        user.id,
        selectedDoctor.id,
        selectedSlot.startTime
      );
      toast.success('Appointment booked successfully! 🎉');
      navigate('/patient/appointments');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Failed to book appointment'
      );
    } finally {
      setLoading(false);
    }
  };

  // Generate next 7 days for date selection
  // Use date-only ISO strings (yyyy-mm-dd) so select value matches options and avoids MUI warnings
  const availableDates = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(new Date(), i + 1);
    const dateOnly = date.toISOString().slice(0, 10);
    return {
      value: dateOnly,
      label: format(date, 'EEE, MMM dd'),
    };
  });

  if (doctorsLoading) {
    return <LoadingSpinner message="Loading doctors..." />;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<ArrowBack />}
          onClick={() => navigate('/patient/dashboard')}
          sx={{ mb: 2 }}
        >
          Back to Dashboard
        </Button>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Book an Appointment 📅
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Schedule your consultation with our expert doctors
        </Typography>
      </Box>

      {/* Stepper */}
      <Card sx={{ mb: 4, p: 3 }}>
        <Stepper activeStep={activeStep}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      </Card>

      {/* Step Content */}
      {activeStep === 0 && (
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Select a Doctor
          </Typography>

          <TextField
            fullWidth
            select
            label="Filter by Specialization"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            sx={{ mb: 3 }}
          >
            <MenuItem value="">All Specializations</MenuItem>
            {SPECIALIZATIONS.map((spec) => (
              <MenuItem key={spec} value={spec}>
                {spec}
              </MenuItem>
            ))}
          </TextField>

          {filteredDoctors.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 6 }}>
              <LocalHospital sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No doctors found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {specialization 
                  ? `No doctors available with specialization: ${specialization}`
                  : 'No doctors are currently available for booking'}
              </Typography>
              {specialization && (
                <Button
                  variant="outlined"
                  onClick={() => setSpecialization('')}
                  sx={{ mt: 2 }}
                >
                  Clear Filter
                </Button>
              )}
            </Box>
          ) : (
            <Grid container spacing={2}>
              {filteredDoctors.map((doctor) => (
                <Grid item xs={12} sm={6} md={4} key={doctor.id}>
                  <Card
                    variant="outlined"
                    sx={{
                      cursor: 'pointer',
                      border:
                        selectedDoctor?.id === doctor.id
                          ? '2px solid'
                          : '1px solid',
                      borderColor:
                        selectedDoctor?.id === doctor.id
                          ? 'primary.main'
                          : 'divider',
                      transition: 'all 0.2s',
                      '&:hover': {
                        boxShadow: 3,
                        transform: 'translateY(-4px)',
                      },
                    }}
                    onClick={() => handleDoctorSelect(doctor)}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: 'primary.main',
                            width: 50,
                            height: 50,
                            mr: 2,
                          }}
                        >
                          {doctor.firstName?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle1" fontWeight={600}>
                            Dr. {doctor.firstName} {doctor.lastName}
                          </Typography>
                          <Chip
                            label={doctor.specialization}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                      {selectedDoctor?.id === doctor.id && (
                        <Chip
                          icon={<CheckCircle />}
                          label="Selected"
                          color="success"
                          size="small"
                          sx={{ mt: 1 }}
                        />
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Card>
      )}

      {activeStep === 1 && (
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Choose Date & Time
          </Typography>

          {selectedDoctor && (
            <Alert severity="info" sx={{ mb: 3 }}>
              Booking with Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}{' '}
              ({selectedDoctor.specialization})
            </Alert>
          )}

          <TextField
            fullWidth
            select
            label="Select Date"
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setSelectedSlot(null);
            }}
            sx={{ mb: 3 }}
          >
            {availableDates.map((date) => (
              <MenuItem key={date.value} value={date.value}>
                {date.label}
              </MenuItem>
            ))}
          </TextField>

          {selectedDate && (
            <>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Available Time Slots
              </Typography>

              {loading ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                  <CircularProgress />
                </Box>
              ) : availableSlots.length === 0 ? (
                <Alert severity="warning">
                  No slots available for this date. Please select another date.
                </Alert>
              ) : (
                <Grid container spacing={2}>
                  {availableSlots.map((slot) => (
                    <Grid item xs={6} sm={4} md={3} key={slot.id}>
                      <Button
                        fullWidth
                        variant={
                          selectedSlot?.id === slot.id ? 'contained' : 'outlined'
                        }
                        onClick={() => setSelectedSlot(slot)}
                        startIcon={<AccessTime />}
                        sx={{
                          py: 1.5,
                          justifyContent: 'flex-start',
                        }}
                      >
                        {format(new Date(slot.startTime), 'hh:mm a')}
                      </Button>
                    </Grid>
                  ))}
                </Grid>
              )}
            </>
          )}
        </Card>
      )}

      {activeStep === 2 && (
        <Card sx={{ p: 3 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Confirm Your Appointment
          </Typography>

          <Box sx={{ mt: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Doctor
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                    <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                      {selectedDoctor?.firstName?.charAt(0)}
                    </Avatar>
                    <Box>
                      <Typography variant="h6" fontWeight={600}>
                        Dr. {selectedDoctor?.firstName} {selectedDoctor?.lastName}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {selectedDoctor?.specialization}
                      </Typography>
                    </Box>
                  </Box>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Appointment Details
                  </Typography>
                  <Box sx={{ mt: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                      <CalendarToday sx={{ mr: 2, color: 'primary.main' }} />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Date
                        </Typography>
                        <Typography variant="body1" fontWeight={600}>
                          {format(new Date(selectedDate), 'EEEE, MMMM dd, yyyy')}
                        </Typography>
                      </Box>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <AccessTime sx={{ mr: 2, color: 'primary.main' }} />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Time
                        </Typography>
                        <Typography variant="body1" fontWeight={600}>
                          {format(new Date(selectedSlot?.startTime), 'hh:mm a')} -{' '}
                          {format(new Date(selectedSlot?.endTime), 'hh:mm a')}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Card>
              </Grid>
            </Grid>

            <Alert severity="info" sx={{ mt: 3 }}>
              <Typography variant="body2">
                <strong>Important:</strong> Please arrive 10 minutes before your
                scheduled time. A confirmation email will be sent to {user?.email}.
              </Typography>
            </Alert>
          </Box>
        </Card>
      )}

      {/* Navigation Buttons */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button
          disabled={activeStep === 0}
          onClick={handleBack}
          startIcon={<ArrowBack />}
          size="large"
        >
          Back
        </Button>

        {activeStep === steps.length - 1 ? (
          <Button
            variant="contained"
            size="large"
            onClick={handleBooking}
            disabled={loading}
            endIcon={<CheckCircle />}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              px: 4,
            }}
          >
            {loading ? 'Booking...' : 'Confirm Booking'}
          </Button>
        ) : (
          <Button
            variant="contained"
            size="large"
            onClick={handleNext}
            endIcon={<ArrowForward />}
            disabled={activeStep === 0 && filteredDoctors.length === 0}
            sx={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            }}
          >
            Next
          </Button>
        )}
      </Box>
    </Container>
  );
};

export default BookAppointment;
