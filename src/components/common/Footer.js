import React from 'react';
import { Box, Container, Typography, Link, Grid } from '@mui/material';
import { LocalHospital, Email, Phone, LocationOn } from '@mui/icons-material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: '#2d3748',
        color: 'white',
        py: 6,
        mt: 'auto',
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid  xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <LocalHospital sx={{ mr: 1, fontSize: 32 }} />
              <Typography variant="h6" fontWeight={700}>
                HealthCare Plus
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: '#a0aec0', mb: 2 }}>
              Your trusted healthcare appointment management system. Book appointments
              with top doctors and manage your health records seamlessly.
            </Typography>
          </Grid>

          

          <Grid item xs={12} md={4}>
            <Typography variant="h6" gutterBottom fontWeight={600}>
              Contact Us
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', color: '#a0aec0' }}>
                <LocationOn sx={{ mr: 1, fontSize: 20 }} />
                <Typography variant="body2">Hyderabad, Telangana, India</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', color: '#a0aec0' }}>
                <Email sx={{ mr: 1, fontSize: 20 }} />
                <Typography variant="body2">srinuvalasani5@gmail.com</Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', color: '#a0aec0' }}>
                <Phone sx={{ mr: 1, fontSize: 20 }} />
                <Typography variant="body2">+91-7893855952</Typography>
              </Box>
            </Box>
          </Grid>
        </Grid>

        <Box
          sx={{
            borderTop: '1px solid rgba(255,255,255,0.1)',
            mt: 4,
            pt: 3,
            textAlign: 'center',
          }}
        >
          <Typography variant="body2" sx={{ color: '#a0aec0' }}>
            © {new Date().getFullYear()} HealthCare Plus. All rights reserved.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;
