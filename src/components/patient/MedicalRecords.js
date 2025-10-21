import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Tabs,
  Tab,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Divider,
} from '@mui/material';
import {
  Description,
  LocalPharmacy,
  ExpandMore,
  CalendarToday,
  Person,
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { patientService } from '../../services/patientService';
import { format } from 'date-fns';
import LoadingSpinner from '../common/LoadingSpinner';

const MedicalRecords = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    if (!user?.id) {
      console.debug('MedicalRecords: waiting for user to be available', user);
      return;
    }
    setLoading(true);
    fetchData();
  }, [user?.id]);

  const fetchData = async () => {
    try {
      console.debug('MedicalRecords.fetchData: user=', user);
      const [records, prescriptions] = await Promise.all([
        patientService.getMedicalRecords(user.id),
        patientService.getPrescriptions(user.id),
      ]);
      console.debug('MedicalRecords raw records=', records, 'prescriptions=', prescriptions);
      setMedicalRecords(records.sort((a, b) => new Date(b.recordDate) - new Date(a.recordDate)));
      setPrescriptions(prescriptions.sort((a, b) => new Date(b.prescriptionDate) - new Date(a.prescriptionDate)));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading medical records..." />;
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Medical Records 📄
        </Typography>
        <Typography variant="body1" color="text.secondary">
          View your complete medical history and prescriptions
        </Typography>
      </Box>

      {/* Tabs */}
      <Card sx={{ mb: 3 }}>
        <Tabs
          value={tabValue}
          onChange={(e, newValue) => setTabValue(newValue)}
          variant="fullWidth"
        >
          <Tab
            icon={<Description />}
            label={`Medical Records (${medicalRecords.length})`}
            iconPosition="start"
          />
          <Tab
            icon={<LocalPharmacy />}
            label={`Prescriptions (${prescriptions.length})`}
            iconPosition="start"
          />
        </Tabs>
      </Card>

      {/* Medical Records Tab */}
      {tabValue === 0 && (
        <>
          {medicalRecords.length === 0 ? (
            <Card sx={{ p: 6, textAlign: 'center' }}>
              <Description sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No medical records found
              </Typography>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {medicalRecords.map((record) => (
                <Grid item xs={12} key={record.id}>
                  <Accordion
                    sx={{
                      borderRadius: 2,
                      '&:before': { display: 'none' },
                      boxShadow: 2,
                    }}
                  >
                    <AccordionSummary expandIcon={<ExpandMore />}>
                      <Box sx={{ width: '100%', pr: 2 }}>
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mb: 1,
                          }}
                        >
                          <Typography variant="h6" fontWeight={600}>
                            {record.diagnosis || 'Medical Consultation'}
                          </Typography>
                          <Chip
                            label={format(new Date(record.recordDate), 'MMM dd, yyyy')}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        </Box>
                        <Typography variant="body2" color="text.secondary">
                          Dr. {record.doctor?.firstName} {record.doctor?.lastName}
                        </Typography>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Box sx={{ p: 2 }}>
                        <Grid container spacing={3}>
                          <Grid item xs={12} md={6}>
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Symptoms
                            </Typography>
                            <Typography variant="body1">
                              {record.symptoms || 'Not recorded'}
                            </Typography>
                          </Grid>

                          <Grid item xs={12} md={6}>
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Diagnosis
                            </Typography>
                            <Typography variant="body1">
                              {record.diagnosis || 'Not recorded'}
                            </Typography>
                          </Grid>

                          <Grid item xs={12}>
                            <Divider sx={{ my: 1 }} />
                          </Grid>

                          <Grid item xs={12} md={4}>
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Blood Pressure
                            </Typography>
                            <Typography variant="body1">
                              {record.bloodPressure || 'Not recorded'}
                            </Typography>
                          </Grid>

                          <Grid item xs={12} md={4}>
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Temperature
                            </Typography>
                            <Typography variant="body1">
                              {record.temperature || 'Not recorded'}
                            </Typography>
                          </Grid>

                          <Grid item xs={12} md={4}>
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Weight
                            </Typography>
                            <Typography variant="body1">
                              {record.weight || 'Not recorded'}
                            </Typography>
                          </Grid>

                          {record.notes && (
                            <>
                              <Grid item xs={12}>
                                <Divider sx={{ my: 1 }} />
                              </Grid>
                              <Grid item xs={12}>
                                <Typography
                                  variant="subtitle2"
                                  color="text.secondary"
                                  gutterBottom
                                >
                                  Doctor's Notes
                                </Typography>
                                <Typography variant="body1">{record.notes}</Typography>
                              </Grid>
                            </>
                          )}
                        </Grid>
                      </Box>
                    </AccordionDetails>
                  </Accordion>
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}

      {/* Prescriptions Tab */}
      {tabValue === 1 && (
        <>
          {prescriptions.length === 0 ? (
            <Card sx={{ p: 6, textAlign: 'center' }}>
              <LocalPharmacy sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No prescriptions found
              </Typography>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {prescriptions.map((prescription) => (
                <Grid item xs={12} key={prescription.id}>
                  <Card
                    sx={{
                      borderLeft: '4px solid',
                      borderColor: 'secondary.main',
                      transition: 'all 0.2s',
                      '&:hover': {
                        boxShadow: 4,
                      },
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          mb: 2,
                        }}
                      >
                        <Box>
                          <Typography variant="h6" fontWeight={600} gutterBottom>
                            Prescription #{prescription.id}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                            <Chip
                              icon={<CalendarToday />}
                              label={format(
                                new Date(prescription.prescriptionDate),
                                'MMM dd, yyyy'
                              )}
                              size="small"
                              variant="outlined"
                            />
                            <Chip
                              icon={<Person />}
                              label={`Dr. ${prescription.doctor?.firstName} ${prescription.doctor?.lastName}`}
                              size="small"
                              variant="outlined"
                            />
                          </Box>
                        </Box>
                        <Chip
                          label={`${prescription.durationDays} days`}
                          color="primary"
                        />
                      </Box>

                      <Divider sx={{ my: 2 }} />

                      <Grid container spacing={2}>
                        <Grid item xs={12}>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            gutterBottom
                          >
                            Medications
                          </Typography>
                          <Typography
                            variant="body1"
                            sx={{ whiteSpace: 'pre-line' }}
                          >
                            {prescription.medications}
                          </Typography>
                        </Grid>

                        <Grid item xs={12}>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                            gutterBottom
                          >
                            Dosage
                          </Typography>
                          <Typography
                            variant="body1"
                            sx={{ whiteSpace: 'pre-line' }}
                          >
                            {prescription.dosage}
                          </Typography>
                        </Grid>

                        {prescription.instructions && (
                          <Grid item xs={12}>
                            <Typography
                              variant="subtitle2"
                              color="text.secondary"
                              gutterBottom
                            >
                              Instructions
                            </Typography>
                            <Typography
                              variant="body1"
                              sx={{ whiteSpace: 'pre-line' }}
                            >
                              {prescription.instructions}
                            </Typography>
                          </Grid>
                        )}
                      </Grid>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}
    </Container>
  );
};

export default MedicalRecords;
