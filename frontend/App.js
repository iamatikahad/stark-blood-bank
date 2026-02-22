import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';

// Pages
import Login from './pages/Login';
import AdminLogin from './pages/AdminLogin';
import DonorDashboard from './pages/DonorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Donors from './pages/Donors';
import AddDonor from './pages/AddDonor';
import DonorDetails from './pages/DonorDetails';
import Donations from './pages/Donations';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import EmergencySearch from './pages/EmergencySearch';
import UpcomingEligible from './pages/UpcomingEligible';

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Toaster position="top-right" />
          <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            
            <Route path="/donor" element={
              <PrivateRoute role="donor">
                <DonorDashboard />
              </PrivateRoute>
            } />
            
            <Route path="/admin" element={
              <PrivateRoute role="admin">
                <AdminDashboard />
              </PrivateRoute>
            } />
            
            <Route path="/admin/donors" element={
              <PrivateRoute role="admin">
                <Donors />
              </PrivateRoute>
            } />
            
            <Route path="/admin/add-donor" element={
              <PrivateRoute role="admin">
                <AddDonor />
              </PrivateRoute>
            } />
            
            <Route path="/admin/donor/:id" element={
              <PrivateRoute role="admin">
                <DonorDetails />
              </PrivateRoute>
            } />
            
            <Route path="/admin/donations" element={
              <PrivateRoute role="admin">
                <Donations />
              </PrivateRoute>
            } />
            
            <Route path="/admin/reports" element={
              <PrivateRoute role="admin">
                <Reports />
              </PrivateRoute>
            } />
            
            <Route path="/admin/emergency" element={
              <PrivateRoute role="admin">
                <EmergencySearch />
              </PrivateRoute>
            } />
            
            <Route path="/admin/upcoming" element={
              <PrivateRoute role="admin">
                <UpcomingEligible />
              </PrivateRoute>
            } />
            
            <Route path="/profile" element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            } />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;