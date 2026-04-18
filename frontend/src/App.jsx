import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { store } from './store';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import { SnackbarProvider } from 'notistack';

const ProtectedRoute = ({ children }) => {
  // In a real app, check store for authentication
  // For demo purposes, we allow viewing
  return <MainLayout>{children}</MainLayout>;
};

function App() {
  return (
    <Provider store={store}>
      <SnackbarProvider maxSnack={3}>
        <BrowserRouter>
          <Routes>
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            {/* Add more routes here */}
          </Routes>
        </BrowserRouter>
      </SnackbarProvider>
    </Provider>
  );
}

export default App;
