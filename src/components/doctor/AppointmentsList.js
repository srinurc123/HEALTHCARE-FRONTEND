import React, { useState, useEffect } from 'react';
import {
  Container,
  Card,
  CardContent,
  Typography,
  Box,
  Grid,
  Button,
  Chip,
  Avatar,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Tabs,
  Tab,
  MenuItem,
} from '@mui/material';
import {
  Cancel,
  CheckCircle,
  Description,
  LocalPharmacy,
  CalendarToday,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { appointmentService } from '../../services/appointmentService';
import { useLocation, useNavigate } from 'react-router-dom';
import LoadingSpinner from '../common/LoadingSpinner';
import { format, startOfWeek, endOfWeek, addDays } from 'date-fns';
import { STATUS_COLORS } from '../../utils/constants';
import { toast } from 'react-toastify';

const AppointmentsList = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [tabValue, setTabValue] = useState(0);
  const [selectedDate, setSelectedDate] = useState('all');
  const [cancelDialog, setCancelDialog] = useState({ open: false, apt: null });
  const [completeDialog, setCompleteDialog] = useState({ open: false, apt: null });

  useEffect(() => {
    fetchAppointments();
    if (location.state?.selectedAppointment) {
      // Auto-select appointment if navigated from dashboard
      setCompleteDialog({
        open: true,
        apt: location.state.selectedAppointment,
      });
    }
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [tabValue, selectedDate, appointments]);

  const fetchAppointments = async () => {
    try {
      const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
      const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });

      const data = await appointmentService.getDoctorAppointments(
        user.id,
        format(addDays(weekStart, -30), "yyyy-MM-dd'T'00:00:00"),
        format(addDays(weekEnd, 30), "yyyy-MM-dd'T'23:59:59")
      );

      const sorted = data.sort(
        (a, b) => new Date(b.appointmentTime) - new Date(a.appointmentTime)
      );
      setAppointments(sorted);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const filterAppointments = () => {
    let filtered = [...appointments];

    // Filter by tab (status)
    switch (tabValue) {
      case 0: // Today
        filtered = filtered.filter((apt) =>
          format(new Date(apt.appointmentTime), 'yyyy-MM-dd') ===
          format(new Date(), 'yyyy-MM-dd')
        );
        break;
      case 1: // Upcoming
        filtered = filtered.filter(
          (apt) =>
            new Date(apt.appointmentTime) > new Date() &&
            apt.status !== 'CANCELLED'
        );
        break;
      case 2: // Completed
        filtered = filtered.filter((apt) => apt.status === 'COMPLETED');
        break;
      case 3: // Cancelled
        filtered = filtered.filter((apt) => apt.status === 'CANCELLED');
        break;
      default:
        break;
    }

    // Filter by date
    if (selectedDate !== 'all') {
      filtered = filtered.filter(
        (apt) =>
          format(new Date(apt.appointmentTime), 'yyyy-MM-dd') === selectedDate
      );
    }

    setFilteredAppointments(filtered);
  };

  const handleCancel = async () => {
    try {
      await appointmentService.cancelAppointment(cancelDialog.apt.id);
      toast.success('Appointment cancelled successfully');
      setCancelDialog({ open: false, apt: null });
      fetchAppointments();
    } catch (error) {
      toast.error('Failed to cancel appointment');
    }
  };

  const handleComplete = async () => {
    try {
      await appointmentService.completeAppointment(completeDialog.apt.id);
      toast.success('Appointment marked as completed');
      setCompleteDialog({ open: false, apt: null });
      fetchAppointments();
    } catch (error) {
      toast.error('Failed to complete appointment');
    }
  };

  const handleCreateRecord = (appointment) => {
    console.debug('Navigating to CreateMedicalRecord with appointment:', appointment);
    navigate('/doctor/medical-records/new', {
      state: { appointment },
    });
  };

  const handleCreatePrescription = (appointment) => {
    console.debug('Navigating to CreatePrescription with appointment:', appointment);
    navigate('/doctor/prescriptions/new', {
      state: { appointment },
    });
  };

  // Generate date options for filter
  const getDateOptions = () => {
    const dates = [];
    for (let i = -7; i <= 7; i++) {
      const date = addDays(new Date(), i);
      dates.push({
        value: format(date, 'yyyy-MM-dd'),
        label: format(date, 'EEE, MMM dd'),
      });
    }
    return dates;
  };

  if (loading) {
    return <LoadingSpinner message="Loading appointments..." />;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Manage Appointments 📋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View and manage your patient appointments
        </Typography>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          variant="fullWidth"
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab
            label={`Today (${
              appointments.filter(
                (a) =>
                  format(new Date(a.appointmentTime), 'yyyy-MM-dd') ===
                  format(new Date(), 'yyyy-MM-dd')
              ).length
            })`}
          />
          <Tab
            label={`Upcoming (${
              appointments.filter(
                (a) =>
                  new Date(a.appointmentTime) > new Date() &&
                  a.status !== 'CANCELLED'
              ).length
            })`}
          />
          <Tab
            label={`Completed (${
              appointments.filter((a) => a.status === 'COMPLETED').length
            })`}
          />
          <Tab
            label={`Cancelled (${
              appointments.filter((a) => a.status === 'CANCELLED').length
            })`}
          />
        </Tabs>

        <Box sx={{ p: 2 }}>
          <TextField
            fullWidth
            select
            label="Filter by Date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            size="small"
          >
            <MenuItem value="all">All Dates</MenuItem>
            {getDateOptions().map((date) => (
              <MenuItem key={date.value} value={date.value}>
                {date.label}
              </MenuItem>
            ))}
          </TextField>
        </Box>
      </Card>

      {/* Appointments List */}
      {filteredAppointments.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <CalendarToday sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No appointments found
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {filteredAppointments.map((appointment) => (
            <Grid item xs={12} key={appointment.id}>
              <Card
                sx={{
                  borderLeft: `4px solid ${STATUS_COLORS[appointment.status]}`,
                  transition: 'all 0.2s',
                  '&:hover': {
                    boxShadow: 4,
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Grid container spacing={2} alignItems="center">
                    {/* Patient Info */}
                    <Grid item xs={12} md={4}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: 'primary.main',
                            width: 56,
                            height: 56,
                          }}
                        >
                          {appointment.patientName?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" fontWeight={600}>
                            {appointment.patientName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Patient ID: {appointment.patientId}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            <CalendarToday
                              sx={{
                                fontSize: 14,
                                mr: 0.5,
                                verticalAlign: 'middle',
                              }}
                            />
                            {format(
                              new Date(appointment.appointmentTime),
                              'MMM dd, yyyy • hh:mm a'
                            )}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    {/* Status */}
                    <Grid item xs={12} md={2}>
                      <Chip
                        label={appointment.status}
                        sx={{
                          bgcolor: STATUS_COLORS[appointment.status],
                          color: 'white',
                          fontWeight: 600,
                        }}
                      />
                    </Grid>

                    {/* Actions */}
                    <Grid item xs={12} md={6}>
                      <Box
                        sx={{
                          display: 'flex',
                          gap: 1,
                          flexWrap: 'wrap',
                          justifyContent: 'flex-end',
                        }}
                      >
                        {appointment.status === 'PENDING' && (
                          <>
                            <Button
                              size="small"
                              variant="contained"
                              color="success"
                              startIcon={<CheckCircle />}
                              onClick={() =>
                                setCompleteDialog({ open: true, apt: appointment })
                              }
                            >
                              Complete
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<Cancel />}
                              onClick={() =>
                                setCancelDialog({ open: true, apt: appointment })
                              }
                            >
                              Cancel
                            </Button>
                          </>
                        )}

                        {(appointment.status === 'CONFIRMED' ||
                          appointment.status === 'PENDING') && (
                          <>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<Description />}
                              onClick={() => handleCreateRecord(appointment)}
                            >
                              Record
                            </Button>
                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<LocalPharmacy />}
                              onClick={() => handleCreatePrescription(appointment)}
                            >
                              Prescribe
                            </Button>
                          </>
                        )}

                        {appointment.status === 'COMPLETED' && (
                          <Chip
                            icon={<CheckCircle />}
                            label="Consultation Completed"
                            color="success"
                            size="small"
                          />
                        )}
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Cancel Dialog */}
      <Dialog
        open={cancelDialog.open}
        onClose={() => setCancelDialog({ open: false, apt: null })}
      >
        <DialogTitle>Cancel Appointment</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to cancel the appointment with{' '}
            {cancelDialog.apt?.patientName} scheduled for{' '}
            {cancelDialog.apt &&
              format(
                new Date(cancelDialog.apt.appointmentTime),
                'MMM dd, yyyy at hh:mm a'
              )}
            ?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialog({ open: false, apt: null })}>
            Keep Appointment
          </Button>
          <Button onClick={handleCancel} color="error" variant="contained">
            Cancel Appointment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Complete Dialog */}
      <Dialog
        open={completeDialog.open}
        onClose={() => setCompleteDialog({ open: false, apt: null })}
      >
        <DialogTitle>Complete Appointment</DialogTitle>
        <DialogContent>
          <Typography gutterBottom>
            Mark appointment with {completeDialog.apt?.patientName} as completed?
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
            You can create medical records and prescriptions before completing.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => handleCreateRecord(completeDialog.apt)}
            startIcon={<Description />}
          >
            Create Record
          </Button>
          <Button
            onClick={() => handleCreatePrescription(completeDialog.apt)}
            startIcon={<LocalPharmacy />}
          >
            Write Prescription
          </Button>
          <Button onClick={handleComplete} color="success" variant="contained">
            Mark Complete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default AppointmentsList;
