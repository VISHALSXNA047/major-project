import React, { useState } from 'react';
import { 
  Box, Paper, Typography, TextField, Button, 
  Container, CircularProgress, IconButton
} from '@mui/material';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import authService from '../services/authService';
import { useSnackbar } from 'notistack';

const schema = yup.object().shape({
  email: yup.string().email('Invalid email').required('Email is required'),
});

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema)
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await authService.forgotPassword(data.email);
      enqueueSnackbar('Password reset email sent! Please check your inbox.', { variant: 'success' });
      navigate('/login');
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Failed to send reset email', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box 
      sx={{ 
        minHeight: '100vh', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
        p: 2
      }}
    >
      <Container maxWidth="sm">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Paper 
            elevation={0} 
            sx={{ 
              p: { xs: 4, md: 6 }, 
              borderRadius: 6, 
              boxShadow: '0 20px 50px rgba(0,0,0,0.05)',
              position: 'relative'
            }}
          >
            <IconButton 
              onClick={() => navigate('/login')}
              sx={{ position: 'absolute', left: 24, top: 24 }}
            >
              <ArrowLeft size={20} />
            </IconButton>

            <Box sx={{ mb: 4, textAlign: 'center', mt: 2 }}>
              <Typography variant="h4" sx={{ fontWeight: 800, mb: 1, color: 'primary.main' }}>
                Forgot Password?
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Enter your email address and we'll send you a link to reset your password.
              </Typography>
            </Box>

            <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%' }}>
              <TextField
                fullWidth
                label="Email Address"
                {...register('email')}
                error={!!errors.email}
                helperText={errors.email?.message}
                margin="normal"
                InputProps={{
                  startAdornment: (
                    <Box sx={{ mr: 1, color: 'text.secondary', display: 'flex' }}>
                      <Mail size={18} />
                    </Box>
                  ),
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
              />

              <Button
                fullWidth
                type="submit"
                variant="contained"
                disabled={loading}
                endIcon={loading ? <CircularProgress size={20} /> : <Send size={20} />}
                sx={{ 
                  mt: 4, 
                  py: 1.5, 
                  borderRadius: 3, 
                  fontSize: '1rem', 
                  fontWeight: 700,
                  boxShadow: '0 8px 25px rgba(59, 130, 246, 0.4)',
                }}
              >
                Send Reset Link
              </Button>
            </Box>
          </Paper>
        </motion.div>
      </Container>
    </Box>
  );
};

export default ForgotPassword;
