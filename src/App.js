import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Login from './components/auth/Login';
import AdminDashboard from './components/admin/AdminDashboard';
import ManageUsers from './components/admin/ManageUsers';
import Signup from './components/auth/Signup';
import PatientDashboard from './components/patient/PatientDashboard';
import DoctorDashboard from './components/doctor/DoctorDashboard';
import BookAppointment from './components/patient/BookAppointment';
import MyAppointments from './components/patient/MyAppointments';
import MedicalRecords from './components/patient/MedicalRecords';
import DoctorList from './components/patient/DoctorList';
import { Box } from '@mui/material';
import AppointmentsList from './components/doctor/AppointmentsList';
import CreateMedicalRecord from './components/doctor/CreateMedicalRecord';
import CreatePrescription from './components/doctor/CreatePrescription';


function App() {
  return (
    <AuthProvider>
      <Router>
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <Box component="main" sx={{ flexGrow: 1, py: 4 }}>
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
         <Route
  path="/admin/dashboard"
  element={
    <ProtectedRoute role="ADMIN">
      <AdminDashboard />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin/users"
  element={
    <ProtectedRoute role="ADMIN">
      <ManageUsers />
    </ProtectedRoute>
  }
/>     
<Route
  path="/doctor/dashboard"
  element={
    <ProtectedRoute role="DOCTOR">
      <DoctorDashboard />
    </ProtectedRoute>
  }
/>
<Route
  path="/doctor/appointments"
  element={
    <ProtectedRoute role="DOCTOR">
      <AppointmentsList />
    </ProtectedRoute>
  }
/>
<Route
  path="/doctor/medical-records/new"
  element={
    <ProtectedRoute role="DOCTOR">
      <CreateMedicalRecord />
    </ProtectedRoute>
  }
/>
<Route
  path="/doctor/prescriptions/new"
  element={
    <ProtectedRoute role="DOCTOR">
      <CreatePrescription />
    </ProtectedRoute>
  }
/>

              {/* Patient Routes */}
              <Route
                path="/patient/dashboard"
                element={
                  <ProtectedRoute role="PATIENT">
                    <PatientDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/doctors"
                element={
                  <ProtectedRoute role="PATIENT">
                    <DoctorList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/book-appointment"
                element={
                  <ProtectedRoute role="PATIENT">
                    <BookAppointment />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/appointments"
                element={
                  <ProtectedRoute role="PATIENT">
                    <MyAppointments />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/patient/medical-records"
                element={
                  <ProtectedRoute role="PATIENT">
                    <MedicalRecords />
                  </ProtectedRoute>
                }
              />

              {/* Doctor Routes */}
              <Route
                path="/doctor/dashboard"
                element={
                  <ProtectedRoute role="DOCTOR">
                    <DoctorDashboard />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </Box>
          <Footer />
        </Box>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </Router>
    </AuthProvider>
  );
}

export default App;
