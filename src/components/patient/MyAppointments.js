import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  Avatar,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Rating,
  TextField,
} from '@mui/material';
import {
  CalendarToday,
  Cancel,
  Star,
  StarBorder,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { appointmentService } from '../../services/appointmentService';
import { patientService } from '../../services/patientService';
import { toast } from 'react-toastify';
import { format } from 'date-fns';
import LoadingSpinner from '../common/LoadingSpinner';
// Assuming STATUS_COLORS and other constants/services/context are correctly imported
import { STATUS_COLORS } from '../../utils/constants'; 

const MyAppointments = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [tabValue, setTabValue] = useState(0);
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [review, setReview] = useState({ rating: 0, comment: '' });
  // Removed state variables for debug information: appointmentsRaw, lastError

  useEffect(() => {
    if (!user?.id) {
      // console.debug('MyAppointments: waiting for user to be available', user); // Removed debug log
      return;
    }
    setLoading(true);
    fetchAppointments();
  }, [user?.id]);

  useEffect(() => {
    filterAppointments();
  }, [tabValue, appointments]);

  const fetchAppointments = async () => {
    try {
      // console.debug('fetchAppointments: user=', user); // Removed debug log
      const data = await appointmentService.getPatientAppointments(user.id);
      // console.debug('fetchAppointments raw data=', data); // Removed debug log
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
    const now = new Date();
    let filtered = [];

    switch (tabValue) {
      case 0: // All
        filtered = appointments;
        break;
      case 1: // Upcoming
        filtered = appointments.filter(
          (apt) =>
            new Date(apt.appointmentTime) > now && apt.status !== 'CANCELLED'
        );
        break;
      case 2: // Past/Completed
        filtered = appointments.filter(
          (apt) =>
            // Include appointments that have passed OR are explicitly completed
            new Date(apt.appointmentTime) <= now || apt.status === 'COMPLETED'
        );
        break;
      case 3: // Cancelled
        filtered = appointments.filter((apt) => apt.status === 'CANCELLED');
        break;
      default:
        filtered = appointments;
    }

    setFilteredAppointments(filtered);
  };

  const handleCancelAppointment = async () => {
    try {
      await appointmentService.cancelAppointment(selectedAppointment.id);
      toast.success('Appointment cancelled successfully');
      fetchAppointments();
      setCancelDialogOpen(false);
    } catch (error) {
      console.error('Failed to cancel appointment:', error);
      toast.error('Failed to cancel appointment');
    }
  };

  const handleSubmitReview = async () => {
    if (review.rating === 0) {
      toast.error('Please provide a rating');
      return;
    }

    try {
      await patientService.addReview({
        // The selectedAppointment might have the doctor object nested. We need the ID.
        doctorId: selectedAppointment.doctor?.id ?? selectedAppointment.doctorId, 
        appointmentId: selectedAppointment.id,
        rating: review.rating,
        comment: review.comment,
      });
      toast.success('Thank you for your feedback! ⭐');
      setReviewDialogOpen(false);
      setReview({ rating: 0, comment: '' });
      // Optionally fetch appointments again to update status if the backend links review status
      // fetchAppointments(); 
    } catch (error) {
      console.error('Failed to submit review:', error);
      toast.error('Failed to submit review');
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading appointments..." />;
  }

  // Helper to determine if the Review button should show (Past, Completed, and NOT already reviewed)
  const isReviewable = (appointment) => {
    // Check if status is COMPLETED
    if (appointment.status !== 'COMPLETED') return false;
    
    // Check if the appointment date is in the past (redundant if status is COMPLETED, but safe)
    if (new Date(appointment.appointmentTime) > new Date()) return false;
    
    // **IMPORTANT:** Add a check here if the API response includes a flag for `isReviewed`
    // e.g., `if (appointment.isReviewed) return false;`
    // Since the flag isn't in your mapping, the button will always show for 'COMPLETED' status. 
    // You'll need to update your service/API if you want to hide it after review.
    return true;
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          My Appointments 📋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View and manage your healthcare appointments
        </Typography>
      </Box>

      <Card sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          variant="scrollable" // Changed to scrollable for better mobile handling
          allowScrollButtonsMobile
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label={`All (${appointments.length})`} />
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
            label={`Past (${
              appointments.filter(
                (a) =>
                  // Check if time is in the past OR if status is explicitly COMPLETED
                  (new Date(a.appointmentTime) <= new Date() && a.status !== 'PENDING') || 
                  a.status === 'COMPLETED'
              ).length
            })`}
          />
          <Tab
            label={`Cancelled (${
              appointments.filter((a) => a.status === 'CANCELLED').length
            })`}
          />
        </Tabs>
      </Card>

      {/* REMOVED DEBUG BOX */}
      
      {filteredAppointments.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <CalendarToday sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No appointments found in this category.
          </Typography>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {filteredAppointments.map((appointment) => (
            <Grid item xs={12} key={appointment.id}>
              <Card
                sx={{
                  borderLeft: `4px solid ${STATUS_COLORS[appointment.status] || 'grey'}`,
                  transition: 'all 0.2s',
                  '&:hover': { boxShadow: 4 },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={6}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar
                          sx={{
                            bgcolor: 'primary.main',
                            width: 56,
                            height: 56,
                          }}
                        >
                          {/* Fallback for Avatar initials */}
                          {appointment.doctorName?.charAt(0) || 'D'}
                        </Avatar>
                        <Box>
                          <Typography variant="h6" fontWeight={600}>
                            {appointment.doctorName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {appointment.specialization}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            <CalendarToday
                              sx={{ fontSize: 14, mr: 0.5, verticalAlign: 'middle' }}
                            />
                            {appointment.appointmentTime 
                            ? format(new Date(appointment.appointmentTime), 'MMM dd, yyyy • hh:mm a')
                            : 'Date/Time Unknown'}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <Chip
                        label={appointment.status}
                        sx={{
                          bgcolor: STATUS_COLORS[appointment.status],
                          color: 'white',
                          fontWeight: 600,
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} md={3}>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        {/* Cancel Button Logic: PENDING and in the future */}
                        {appointment.status === 'PENDING' &&
                          new Date(appointment.appointmentTime) > new Date() && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="error"
                              startIcon={<Cancel />}
                              onClick={() => {
                                setSelectedAppointment(appointment);
                                setCancelDialogOpen(true);
                              }}
                            >
                              Cancel
                            </Button>
                          )}

                        {/* Review Button Logic: COMPLETED */}
                        {isReviewable(appointment) && (
                          <Button
                            size="small"
                            variant="outlined"
                            color="warning"
                            startIcon={<Star />}
                            onClick={() => {
                              setSelectedAppointment(appointment);
                              setReviewDialogOpen(true);
                            }}
                          >
                            Review
                          </Button>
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

      {/* Dialog for Appointment Cancellation */}
      <Dialog open={cancelDialogOpen} onClose={() => setCancelDialogOpen(false)}>
        <DialogTitle>Cancel Appointment</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to cancel your appointment with{' '}
            **{selectedAppointment?.doctorName}** on{' '}
            {selectedAppointment?.appointmentTime &&
              format(
                new Date(selectedAppointment.appointmentTime),
                'MMM dd, yyyy at hh:mm a'
              )}
            ?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)}>Keep Appointment</Button>
          <Button
            onClick={handleCancelAppointment}
            color="error"
            variant="contained"
          >
            Cancel Appointment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog for Review Submission */}
      <Dialog
        open={reviewDialogOpen}
        onClose={() => setReviewDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Rate Your Experience</DialogTitle>
        <DialogContent>
          <Box sx={{ py: 2 }}>
            <Typography variant="subtitle1" gutterBottom>
              How was your appointment with {selectedAppointment?.doctorName}?
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 3 }}>
              <Rating
                value={review.rating}
                onChange={(e, newValue) =>
                  setReview({ ...review, rating: newValue })
                }
                size="large"
                icon={<Star fontSize="inherit" />}
                emptyIcon={<StarBorder fontSize="inherit" />}
              />
            </Box>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Share your experience (optional)"
              value={review.comment}
              onChange={(e) => setReview({ ...review, comment: e.target.value })}
              placeholder="Tell us about your consultation..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReviewDialogOpen(false)}>Cancel</Button>
          <Button
            onClick={handleSubmitReview}
            variant="contained"
            disabled={review.rating === 0}
          >
            Submit Review
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MyAppointments;