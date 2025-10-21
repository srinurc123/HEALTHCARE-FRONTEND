import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Grid, Card, CardContent,
  Button, Avatar, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, MenuItem
} from '@mui/material';
import { adminService } from '../../services/adminService';
import LoadingSpinner from '../common/LoadingSpinner';
import { ROLES } from '../../utils/constants';
import { toast } from 'react-toastify';

const ManageUsers = () => {
  const [loading, setLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, user: null, role: '' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const [p, d] = await Promise.all([
        adminService.getAllPatients(),
        adminService.getAllDoctors()
      ]);
      setPatients(p);
      setDoctors(d);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await adminService.deleteUser(deleteDialog.role, deleteDialog.user.id);
      toast.success('User deleted successfully');
      fetchUsers();
    } catch {
      toast.error('Failed to delete user');
    } finally {
      setDeleteDialog({ open: false, user: null, role: '' });
    }
  };

  if (loading) return <LoadingSpinner message="Loading users..." />;

  const renderUserCard = (user, role) => (
    <Grid item xs={12} md={6} key={`${role}-${user.id}`}>
      <Card variant="outlined">
        <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: role === ROLES.PATIENT ? '#667eea' : '#4caf50' }}>
              {user.email.charAt(0).toUpperCase()}
            </Avatar>
            <Box>
              <Typography fontWeight={600}>{user.email}</Typography>
              <Typography variant="body2" color="text.secondary">
                {role.charAt(0) + role.slice(1).toLowerCase()}
              </Typography>
            </Box>
          </Box>
          <Button color="error" onClick={() => setDeleteDialog({ open: true, user, role })}>
            Delete
          </Button>
        </CardContent>
      </Card>
    </Grid>
  );

  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>Manage Users</Typography>

      <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>Patients</Typography>
      <Grid container spacing={2}>
        {patients.length === 0
          ? <Typography color="text.secondary">No patients found.</Typography>
          : patients.map((p) => renderUserCard(p, ROLES.PATIENT))
        }
      </Grid>

      <Typography variant="h6" sx={{ mt: 4, mb: 2 }}>Doctors</Typography>
      <Grid container spacing={2}>
        {doctors.length === 0
          ? <Typography color="text.secondary">No doctors found.</Typography>
          : doctors.map((d) => renderUserCard(d, ROLES.DOCTOR))
        }
      </Grid>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, user: null, role: '' })}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete {deleteDialog.user?.email} ({deleteDialog.role.toLowerCase()})?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, user: null, role: '' })}>Cancel</Button>
          <Button color="error" onClick={handleDelete}>Delete</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ManageUsers;
