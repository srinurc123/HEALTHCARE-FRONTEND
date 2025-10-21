import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Container,
} from '@mui/material';
import {
  LocalHospital,
  AccountCircle,
  ExitToApp,
  Dashboard,
  CalendarToday,
  Person,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenu = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleClose();
    navigate('/login');
  };

  const handleNavigation = (path) => {
    navigate(path);
    handleClose();
  };

  return (
    <AppBar
      position="sticky"
      sx={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <LocalHospital sx={{ mr: 1, fontSize: 32 }} />
          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{
              flexGrow: 1,
              fontWeight: 700,
              letterSpacing: 1,
              cursor: 'pointer',
            }}
            onClick={() => navigate(isAuthenticated ? (user?.role === 'PATIENT' ? '/patient/dashboard' : '/doctor/dashboard') : '/login')}
          >
            HealthCare Plus
          </Typography>

          {isAuthenticated ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography variant="body2" sx={{ display: { xs: 'none', sm: 'block' } }}>
                {user?.email}
              </Typography>
              <IconButton
                size="large"
                onClick={handleMenu}
                color="inherit"
                sx={{
                  '&:hover': {
                    background: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}>
                  {user?.email?.charAt(0).toUpperCase()}
                </Avatar>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleClose}
                PaperProps={{
                  sx: {
                    mt: 1,
                    borderRadius: 2,
                    minWidth: 200,
                  },
                }}
              >
                <MenuItem onClick={() => handleNavigation(user?.role === 'PATIENT' ? '/patient/dashboard' : '/doctor/dashboard')}>
                  <Dashboard sx={{ mr: 2 }} /> Dashboard
                </MenuItem>
                {user?.role === 'PATIENT' && (
                  <>
                    <MenuItem onClick={() => handleNavigation('/patient/appointments')}>
                      <CalendarToday sx={{ mr: 2 }} /> My Appointments
                    </MenuItem>
                    <MenuItem onClick={() => handleNavigation('/patient/medical-records')}>
                      <Person sx={{ mr: 2 }} /> Medical Records
                    </MenuItem>
                  </>
                )}
                <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                  <ExitToApp sx={{ mr: 2 }} /> Logout
                </MenuItem>
              </Menu>
            </Box>
          ) : (
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                color="inherit"
                onClick={() => navigate('/login')}
                startIcon={<AccountCircle />}
                sx={{
                  '&:hover': {
                    background: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Login
               </Button>

               <Button
                color="inherit"
                onClick={() => navigate('/signup')}
                startIcon={<AccountCircle />}
                sx={{
                  '&:hover': {
                    background: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Signup
              </Button>
            </Box>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
