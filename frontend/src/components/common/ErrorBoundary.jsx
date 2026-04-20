import React from 'react';
import { Box, Typography, Button, Paper } from '@mui/material';
import { AlertTriangle, RefreshCw } from 'lucide-react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[System Crash Detected]:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <Box sx={{ 
          height: '100vh', display: 'flex', alignItems: 'center', 
          justifyContent: 'center', p: 3, bgcolor: 'rgba(0,0,0,0.01)' 
        }}>
          <Paper sx={{ p: 6, borderRadius: 6, textAlign: 'center', maxWidth: 500, boxShadow: '0 20px 50px rgba(0,0,0,0.05)' }}>
            <Box sx={{ color: 'error.main', mb: 3 }}>
              <AlertTriangle size={64} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>Kernel Panic (UI)</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
              The current module encountered a critical runtime error. We've logged the incident for institutional auditing.
            </Typography>
            <Button 
              variant="contained" 
              startIcon={<RefreshCw size={18}/>}
              onClick={() => window.location.reload()}
              sx={{ borderRadius: 3, fontWeight: 700 }}
            >
              Restart Application
            </Button>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
