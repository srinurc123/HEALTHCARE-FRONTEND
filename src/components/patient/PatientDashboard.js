import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Avatar,
  Chip,
} from '@mui/material';
import {
  CalendarToday,
  LocalHospital,
  Description,
  TrendingUp,
  Add,
  Event,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { appointmentService } from '../../services/appointmentService';
import { patientService } from '../../services/patientService';
import LoadingSpinner from '../common/LoadingSpinner';
import { format } from 'date-fns';
import { STATUS_COLORS } from '../../utils/constants';

const StatCard = ({ title, value, icon, color, action, actionText }) => (
  <Card
    sx={{
      height: '100%',
      background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
      border: `1px solid ${color}30`,
      transition: 'all 0.3s',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: `0 8px 24px ${color}40`,
      },
    }}
  >
    <CardContent>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Avatar
          sx={{
            bgcolor: color,
            width: 56,
            height: 56,
            mr: 2,
          }}
        >
          {icon}
        </Avatar>
        <Box>
          <Typography variant="h4" fontWeight={700} color={color}>
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
        </Box>
      </Box>
      {action && (
        <Button
          fullWidth
          variant="outlined"
          size="small"
          onClick={action}
          sx={{
            borderColor: color,
            color: color,
            '&:hover': {
              borderColor: color,
              bgcolor: `${color}10`,
            },
          }}
        >
          {actionText}
        </Button>
      )}
    </CardContent>
  </Card>
);

const PatientDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalAppointments: 0,
    upcomingAppointments: 0,
    medicalRecords: 0,
    prescriptions: 0,
  });
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [appointments, records, prescriptions] = await Promise.all([
        appointmentService.getPatientAppointments(user.id),
        patientService.getMedicalRecords(user.id),
        patientService.getPrescriptions(user.id),
      ]);

      const upcoming = appointments.filter(
        (apt) =>
          new Date(apt.appointmentTime) > new Date() &&
          apt.status !== 'CANCELLED'
      );

      setStats({
        totalAppointments: appointments.length,
        upcomingAppointments: upcoming.length,
        medicalRecords: records.length,
        prescriptions: prescriptions.length,
      });

      setUpcomingAppointments(upcoming.slice(0, 3));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading your dashboard..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Welcome back, {user?.email?.split('@')[0]}! 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Manage your appointments and health records all in one place
        </Typography>
      </Box>

      {/* Quick Actions */}
      <Box sx={{ mb: 4 }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<Add />}
          onClick={() => navigate('/patient/book-appointment')}
          sx={{
            mr: 2,
            py: 1.5,
            px: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          Book New Appointment
        </Button>
        <Button
          variant="outlined"
          size="large"
          startIcon={<LocalHospital />}
          onClick={() => navigate('/patient/doctors')}
          sx={{ py: 1.5, px: 3 }}
        >
          Browse Doctors
        </Button>
      </Box>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Appointments"
            value={stats.totalAppointments}
            icon={<CalendarToday />}
            color="#667eea"
            action={() => navigate('/patient/appointments')}
            actionText="View All"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Upcoming"
            value={stats.upcomingAppointments}
            icon={<Event />}
            color="#4caf50"
            action={() => navigate('/patient/appointments')}
            actionText="View Schedule"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Medical Records"
            value={stats.medicalRecords}
            icon={<Description />}
            color="#ff9800"
            action={() => navigate('/patient/medical-records')}
            actionText="View Records"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Prescriptions"
            value={stats.prescriptions}
            icon={<TrendingUp />}
            color="#2196f3"
            action={() => navigate('/patient/medical-records')}
            actionText="View All"
          />
        </Grid>
      </Grid>

      {/* Upcoming Appointments */}
      <Card sx={{ borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 3,
            }}
          >
            <Typography variant="h5" fontWeight={600}>
              Upcoming Appointments
            </Typography>
            <Button
              size="small"
              onClick={() => navigate('/patient/appointments')}
              sx={{ color: 'primary.main' }}
            >
              View All →
            </Button>
          </Box>

          {upcomingAppointments.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <CalendarToday sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
              <Typography variant="body1" color="text.secondary">
                No upcoming appointments
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => navigate('/patient/book-appointment')}
                sx={{ mt: 2 }}
              >
                Book Your First Appointment
              </Button>
            </Box>
          ) : (
            <Grid container spacing={2}>
              {upcomingAppointments.map((appointment) => (
                <Grid item xs={12} key={appointment.id}>
                  <Card
                    variant="outlined"
                    sx={{
                      p: 2,
                      borderLeft: `4px solid ${STATUS_COLORS[appointment.status]}`,
                      transition: 'all 0.2s',
                      '&:hover': {
                        boxShadow: 2,
                        transform: 'translateX(4px)',
                      },
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: 'primary.main',
                            width: 48,
                            height: 48,
                          }}
                        >
                          {appointment.doctorName?.charAt(0)}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" fontWeight={600}>
                            {appointment.doctorName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {appointment.specialization}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {format(
                              new Date(appointment.appointmentTime),
                              'MMM dd, yyyy • hh:mm a'
                            )}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={appointment.status}
                        size="small"
                        sx={{
                          bgcolor: STATUS_COLORS[appointment.status],
                          color: 'white',
                          fontWeight: 600,
                        }}
                      />
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default PatientDashboard;
