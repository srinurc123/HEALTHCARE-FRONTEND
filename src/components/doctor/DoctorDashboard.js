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
  LinearProgress,
} from '@mui/material';
import {
  CalendarMonth,
  Person,
  Assignment,
  Insights,
  AccessTime,
  TrendingUp,
  Add,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { appointmentService } from '../../services/appointmentService';
import LoadingSpinner from '../common/LoadingSpinner';
import { format, addDays, isToday, isTomorrow } from 'date-fns';
import { STATUS_COLORS } from '../../utils/constants';

const StatCard = ({ title, value, icon, color, subtitle, trend }) => (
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
        <Box sx={{ flex: 1 }}>
          <Typography variant="h3" fontWeight={700} color={color}>
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>
      {trend && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TrendingUp sx={{ fontSize: 16, color: 'success.main' }} />
          <Typography variant="caption" color="success.main" fontWeight={600}>
            {trend}
          </Typography>
        </Box>
      )}
    </CardContent>
  </Card>
);

const AppointmentCard = ({ appointment, onManage }) => (
  <Card
    variant="outlined"
    sx={{
      mb: 2,
      borderLeft: `4px solid ${STATUS_COLORS[appointment.status]}`,
      transition: 'all 0.2s',
      '&:hover': {
        boxShadow: 3,
        transform: 'translateX(4px)',
      },
    }}
  >
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar sx={{ bgcolor: 'primary.main' }}>
            {appointment.patientName?.charAt(0)}
          </Avatar>
          <Box>
            <Typography variant="subtitle1" fontWeight={600}>
              {appointment.patientName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <AccessTime sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }} />
              {format(new Date(appointment.appointmentTime), 'hh:mm a')}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Chip
            label={appointment.status}
            size="small"
            sx={{
              bgcolor: STATUS_COLORS[appointment.status],
              color: 'white',
              fontWeight: 600,
              mb: 1,
            }}
          />
          <Button size="small" variant="outlined" onClick={() => onManage(appointment)}>
            Manage
          </Button>
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayAppointments: 0,
    upcomingAppointments: 0,
    completedToday: 0,
    totalPatients: 0,
  });
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [tomorrowAppointments, setTomorrowAppointments] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const today = new Date();
      const tomorrow = addDays(today, 1);
      const nextWeek = addDays(today, 7);

      // Fetch today's appointments
      const todayData = await appointmentService.getDoctorAppointments(
        user.id,
        format(today, "yyyy-MM-dd'T'00:00:00"),
        format(today, "yyyy-MM-dd'T'23:59:59")
      );

      // Fetch tomorrow's appointments
      const tomorrowData = await appointmentService.getDoctorAppointments(
        user.id,
        format(tomorrow, "yyyy-MM-dd'T'00:00:00"),
        format(tomorrow, "yyyy-MM-dd'T'23:59:59")
      );

      // Fetch upcoming week appointments
      const upcomingData = await appointmentService.getDoctorAppointments(
        user.id,
        format(today, "yyyy-MM-dd'T'00:00:00"),
        format(nextWeek, "yyyy-MM-dd'T'23:59:59")
      );

      const completedToday = todayData.filter((a) => a.status === 'COMPLETED').length;
      const uniquePatients = new Set(upcomingData.map((a) => a.patientId)).size;

      setStats({
        todayAppointments: todayData.length,
        upcomingAppointments: upcomingData.length,
        completedToday: completedToday,
        totalPatients: uniquePatients,
      });

      setTodayAppointments(todayData.sort((a, b) => 
        new Date(a.appointmentTime) - new Date(b.appointmentTime)
      ));
      setTomorrowAppointments(tomorrowData.sort((a, b) => 
        new Date(a.appointmentTime) - new Date(b.appointmentTime)
      ));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleManageAppointment = (appointment) => {
    navigate('/doctor/appointments', { state: { selectedAppointment: appointment } });
  };

  const calculateProgress = () => {
    if (stats.todayAppointments === 0) return 0;
    return (stats.completedToday / stats.todayAppointments) * 100;
  };

  if (loading) {
    return <LoadingSpinner message="Loading your dashboard..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Welcome Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Welcome back, Dr. {user?.email?.split('@')[0]}! 👨‍⚕️
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here's your overview for {format(new Date(), 'EEEE, MMMM dd, yyyy')}
        </Typography>
      </Box>

      {/* Quick Actions */}
      <Box sx={{ mb: 4, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Button
          variant="contained"
          size="large"
          startIcon={<Assignment />}
          onClick={() => navigate('/doctor/appointments')}
          sx={{
            py: 1.5,
            px: 3,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          }}
        >
          View All Appointments
        </Button>
        <Button
          variant="outlined"
          size="large"
          startIcon={<Add />}
          onClick={() => navigate('/doctor/medical-records/new')}
          sx={{ py: 1.5, px: 3 }}
        >
          Create Medical Record
        </Button>
        <Button
          variant="outlined"
          size="large"
          startIcon={<Add />}
          onClick={() => navigate('/doctor/prescriptions/new')}
          sx={{ py: 1.5, px: 3 }}
        >
          Write Prescription
        </Button>
      </Box>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Today's Appointments"
            value={stats.todayAppointments}
            icon={<CalendarMonth />}
            color="#4caf50"
            subtitle={`${stats.completedToday} completed`}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Upcoming (7 days)"
            value={stats.upcomingAppointments}
            icon={<Assignment />}
            color="#2196f3"
            trend="+12% from last week"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Completed Today"
            value={stats.completedToday}
            icon={<Insights />}
            color="#ff9800"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Patients"
            value={stats.totalPatients}
            icon={<Person />}
            color="#667eea"
            subtitle="This week"
          />
        </Grid>
      </Grid>

      {/* Today's Progress */}
      {stats.todayAppointments > 0 && (
        <Card sx={{ mb: 4, p: 3 }}>
          <Typography variant="h6" fontWeight={600} gutterBottom>
            Today's Progress
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={{ flex: 1 }}>
              <LinearProgress
                variant="determinate"
                value={calculateProgress()}
                sx={{
                  height: 10,
                  borderRadius: 5,
                  bgcolor: 'grey.200',
                  '& .MuiLinearProgress-bar': {
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  },
                }}
              />
            </Box>
            <Typography variant="body2" color="text.secondary" fontWeight={600}>
              {stats.completedToday} / {stats.todayAppointments}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
            {calculateProgress().toFixed(0)}% appointments completed today
          </Typography>
        </Card>
      )}

      {/* Today's Schedule */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 3 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Typography variant="h6" fontWeight={600}>
                Today's Schedule
              </Typography>
              <Chip
                label={`${todayAppointments.length} appointments`}
                color="primary"
                size="small"
              />
            </Box>

            {todayAppointments.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <CalendarMonth sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  No appointments scheduled for today
                </Typography>
              </Box>
            ) : (
              <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
                {todayAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    onManage={handleManageAppointment}
                  />
                ))}
              </Box>
            )}
          </Card>
        </Grid>

        {/* Tomorrow's Schedule */}
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 3 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2,
              }}
            >
              <Typography variant="h6" fontWeight={600}>
                Tomorrow's Schedule
              </Typography>
              <Chip
                label={`${tomorrowAppointments.length} appointments`}
                color="secondary"
                size="small"
              />
            </Box>

            {tomorrowAppointments.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <CalendarMonth sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
                <Typography variant="body1" color="text.secondary">
                  No appointments scheduled for tomorrow
                </Typography>
              </Box>
            ) : (
              <Box sx={{ maxHeight: 400, overflowY: 'auto' }}>
                {tomorrowAppointments.map((appointment) => (
                  <AppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    onManage={handleManageAppointment}
                  />
                ))}
              </Box>
            )}
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default DoctorDashboard;
