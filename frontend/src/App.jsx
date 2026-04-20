import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import { store } from './store';
import MainLayout from './components/layout/MainLayout';
import ErrorBoundary from './components/common/ErrorBoundary';

// Pages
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
 * Enhanced Protected Route with RBAC
 */
const ProtectedRoute = ({ children, roles = [] }) => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);
  
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  
  // Role Gate
  if (roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <MainLayout>{children}</MainLayout>;
};

const AnonymousRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;
  return children;
};

function App() {
  return (
    <Provider store={store}>
      <ErrorBoundary>
        <SnackbarProvider 
          maxSnack={3} 
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          autoHideDuration={3000}
        >
          <BrowserRouter>
            <Routes>
              {/* Auth Gateway */}
              <Route path="/login" element={<AnonymousRoute><Login /></AnonymousRoute>} />
              <Route path="/forgot-password" element={<AnonymousRoute><ForgotPassword /></AnonymousRoute>} />
              <Route path="/reset-password" element={<AnonymousRoute><ResetPassword /></AnonymousRoute>} />

              {/* Core Ecosystem */}
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              
              <Route path="/attendance" element={
                <ProtectedRoute roles={['FACULTY', 'HOD', 'ADMIN']}>
                  <FacultyPanel />
                </ProtectedRoute>
              } />

              <Route path="/marks" element={
                <ProtectedRoute>
                  <StudentPanel />
                </ProtectedRoute>
              } />

              <Route path="/fees" element={
                <ProtectedRoute roles={['STUDENT', 'ADMIN']}>
                  <FeesPanel />
                </ProtectedRoute>
              } />

              <Route path="/timetable" element={<ProtectedRoute><TimetablePanel /></ProtectedRoute>} />
              <Route path="/assignments" element={<ProtectedRoute><AssignmentPanel /></ProtectedRoute>} />

              <Route path="/users" element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminPanel />
                </ProtectedRoute>
              } />

              {/* Redirection Layer */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </SnackbarProvider>
      </ErrorBoundary>
    </Provider>
  );
}

export default App;
