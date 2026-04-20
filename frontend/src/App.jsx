import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import { store } from './store';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import StudentPanel from './pages/StudentPanel';
import FacultyPanel from './pages/FacultyPanel';
import FeesPanel from './pages/FeesPanel';
import TimetablePanel from './pages/TimetablePanel';
import AssignmentPanel from './pages/AssignmentPanel';
import AdminPanel from './pages/AdminPanel';
import { SnackbarProvider } from 'notistack';

/**
 * Protected Route Wrapper
 * Gating access to authorized dashboard modules
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <MainLayout>{children}</MainLayout>;
};

/**
 * Anonymous Route Wrapper
 * Redirecting authenticated users away from the login gateway
 */
const AnonymousRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <Provider store={store}>
      <SnackbarProvider 
        maxSnack={3} 
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        autoHideDuration={3000}
      >
        <BrowserRouter>
          <Routes>
            {/* Public Gateway */}
            <Route 
              path="/login" 
              element={
                <AnonymousRoute>
                  <Login />
                </AnonymousRoute>
              } 
            />

            <Route 
              path="/forgot-password" 
              element={
                <AnonymousRoute>
                  <ForgotPassword />
                </AnonymousRoute>
              } 
            />

            <Route 
              path="/reset-password" 
              element={
                <AnonymousRoute>
                  <ResetPassword />
                </AnonymousRoute>
              } 
            />

            {/* Protected Core */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/attendance" 
              element={
                <ProtectedRoute>
                  <FacultyPanel />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/marks" 
              element={
                <ProtectedRoute>
                  <StudentPanel />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/fees" 
              element={
                <ProtectedRoute>
                  <FeesPanel />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/timetable" 
              element={
                <ProtectedRoute>
                  <TimetablePanel />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/assignments" 
              element={
                <ProtectedRoute>
                  <AssignmentPanel />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/users" 
              element={
                <ProtectedRoute>
                  <AdminPanel />
                </ProtectedRoute>
              } 
            />

            {/* Default Redirection */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            
            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </BrowserRouter>
      </SnackbarProvider>
    </Provider>
  );
}

export default App;
