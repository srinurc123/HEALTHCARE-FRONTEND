import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  MenuItem,
  Avatar,
  Button,
  Rating,
  Chip,
  InputAdornment,
} from '@mui/material';
import { Search, LocalHospital, Star, CalendarToday } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { doctorService } from '../../services/doctorService';
import { patientService } from '../../services/patientService';
import LoadingSpinner from '../common/LoadingSpinner';
import { SPECIALIZATIONS } from '../../utils/constants';

const DoctorCard = ({ doctor, onBookAppointment }) => {
  const [rating, setRating] = useState(0);

  useEffect(() => {
    fetchRating();
  }, [doctor.id]);

  const fetchRating = async () => {
    try {
      const avgRating = await patientService.getDoctorRating(doctor.id);
      setRating(avgRating);
    } catch (error) {
      console.error('Error fetching rating:', error);
    }
  };

  return (
    <Card
      sx={{
        height: '100%',
        transition: 'all 0.3s',
        '&:hover': {
          transform: 'translateY(-8px)',
          boxShadow: '0 12px 40px rgba(0,0,0,0.15)',
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Avatar
            sx={{
              bgcolor: 'primary.main',
              width: 64,
              height: 64,
              mr: 2,
              fontSize: '1.5rem',
            }}
          >
            {doctor.firstName?.charAt(0)}
            {doctor.lastName?.charAt(0)}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" fontWeight={600}>
              Dr. {doctor.firstName} {doctor.lastName}
            </Typography>
            <Chip
              label={doctor.specialization}
              size="small"
              color="primary"
              sx={{ mt: 0.5 }}
            />
          </Box>
        </Box>

        <Box sx={{ mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <Rating value={rating} precision={0.5} readOnly size="small" />
            <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
              ({rating.toFixed(1)})
            </Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {doctor.email}
          </Typography>
        </Box>

        <Button
          fullWidth
          variant="contained"
          startIcon={<CalendarToday />}
          onClick={() => onBookAppointment(doctor)}
          sx={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #5568d3 0%, #5f3d82 100%)',
            },
          }}
        >
          Book Appointment
        </Button>
      </CardContent>
    </Card>
  );
};

const DoctorList = () => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialization, setSelectedSpecialization] = useState('All');

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    filterDoctors();
  }, [searchTerm, selectedSpecialization, doctors]);

  const fetchDoctors = async () => {
    try {
      const data = await doctorService.getAllDoctors();
      setDoctors(data);
      setFilteredDoctors(data);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterDoctors = () => {
    let filtered = doctors;

    if (selectedSpecialization !== 'All') {
      filtered = filtered.filter(
        (doc) => doc.specialization === selectedSpecialization
      );
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (doc) =>
          doc.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          doc.specialization.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredDoctors(filtered);
  };

  const handleBookAppointment = (doctor) => {
    navigate('/patient/book-appointment', { state: { selectedDoctor: doctor } });
  };

  if (loading) {
    return <LoadingSpinner message="Loading doctors..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Find Your Doctor 🩺
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Browse our network of qualified healthcare professionals
        </Typography>
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 4, p: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search by name or specialization..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search color="primary" />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              select
              label="Specialization"
              value={selectedSpecialization}
              onChange={(e) => setSelectedSpecialization(e.target.value)}
            >
              <MenuItem value="All">All Specializations</MenuItem>
              {SPECIALIZATIONS.map((spec) => (
                <MenuItem key={spec} value={spec}>
                  {spec}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        </Grid>
      </Card>

      {/* Results */}
      {filteredDoctors.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <LocalHospital sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No doctors found matching your criteria
          </Typography>
        </Card>
      ) : (
        <>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
            Showing {filteredDoctors.length} doctor{filteredDoctors.length !== 1 ? 's' : ''}
          </Typography>
          <Grid container spacing={3}>
            {filteredDoctors.map((doctor) => (
              <Grid item xs={12} sm={6} md={4} key={doctor.id}>
                <DoctorCard
                  doctor={doctor}
                  onBookAppointment={handleBookAppointment}
                />
              </Grid>
            ))}
          </Grid>
        </>
      )}
    </Container>
  );
};

export default DoctorList;
