import React, { useEffect, useState, useCallback } from 'react';
import { 
  Box, Typography, Paper, Grid, Table, 
  TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, Avatar, Button, TextField, IconButton,
  CircularProgress, Tooltip as MuiTooltip, Skeleton,
  Dialog, DialogTitle, DialogContent, DialogActions, MenuItem,
  Tabs, Tab
} from '@mui/material';
import { ShieldCheck, UserPlus, Search, Trash2, Edit3, RefreshCw, Mail, Lock, User as UserIcon, Wallet, CreditCard } from 'lucide-react';
import userService from '../services/userService';
import academicService from '../services/academicService';
import api from '../services/api';
import { useSnackbar } from 'notistack';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';

const AdminPanel = () => {
  const [tab, setTab] = useState(0);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { enqueueSnackbar } = useSnackbar();

  // Invite Dialog State
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  // Treasury State
  const [feeAccounts, setFeeAccounts] = useState([]);
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [selectedFee, setSelectedFee] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      if (tab === 0) {
        const response = await userService.getUsers({ search });
        if (response.success) setUsers(response.data.users);
      } else {
        const response = await academicService.getAllFeeAccounts();
        if (response.success) setFeeAccounts(response.data);
      }
    } catch (error) {
      enqueueSnackbar('Data retrieval failure', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [tab, search, enqueueSnackbar]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onInviteSubmit = async (data) => {
    setSubmitting(true);
    try {
      await api.post('/auth/register', { ...data, tenantId: 'INST-001' }); 
      enqueueSnackbar('Member invited successfully!', { variant: 'success' });
      setIsInviteOpen(false);
      reset();
      fetchData();
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Failed to invite member', { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordPayment = async (data) => {
    setSubmitting(true);
    try {
      await academicService.recordFeeTransaction({
        studentId: selectedFee.studentId._id,
        amount: Number(data.amount),
        method: data.method
      });
      enqueueSnackbar('Payment recorded successfully', { variant: 'success' });
      setIsPayOpen(false);
      fetchData();
    } catch (error) {
      enqueueSnackbar('Failed to record transaction', { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
        <Tabs value={tab} onChange={(e, v) => setTab(v)}>
          <Tab icon={<UserIcon size={18}/>} iconPosition="start" label="Identity Management" sx={{ fontWeight: 700 }} />
          <Tab icon={<Wallet size={18}/>} iconPosition="start" label="Institutional Treasury" sx={{ fontWeight: 700 }} />
        </Tabs>
      </Box>
      
      {tab === 0 ? (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 4, boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>Member Directory</Typography>
                <Button variant="contained" startIcon={<UserPlus size={18}/>} onClick={() => setIsInviteOpen(true)} sx={{ borderRadius: 3 }}>
                  Invite Member
                </Button>
              </Box>
              <TextField 
                fullWidth placeholder="Search by email..." value={search} onChange={(e) => setSearch(e.target.value)}
                sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
              />
              <TableContainer>
                <Table>
                  <TableHead><TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Identity</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Actions</TableCell>
                  </TableRow></TableHead>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u._id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.soft', color: 'primary.main', fontSize: 13, fontWeight: 800 }}>{u.email[0].toUpperCase()}</Avatar>
                            <Box><Typography variant="body2" sx={{ fontWeight: 600 }}>{u.email}</Typography></Box>
                          </Box>
                        </TableCell>
                        <TableCell><Chip label={u.role} size="small" variant="soft" /></TableCell>
                        <TableCell><Chip label={u.status} size="small" color={u.status === 'ACTIVE' ? 'success' : 'error'} /></TableCell>
                        <TableCell align="right">
                          <IconButton size="small"><Edit3 size={18}/></IconButton>
                          <IconButton size="small" color="error"><Trash2 size={18}/></IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Paper sx={{ p: 3, borderRadius: 4, boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
              <Typography variant="h6" sx={{ fontWeight: 800, mb: 3 }}>Financial Ledger (All Accounts)</Typography>
              <TableContainer>
                <Table>
                  <TableHead><TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Outstanding</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Action</TableCell>
                  </TableRow></TableHead>
                  <TableBody>
                    {feeAccounts.map((f) => (
                      <TableRow key={f._id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{f.studentId?.email}</Typography>
                        </TableCell>
                        <TableCell>₹{(f.totalAmount - f.paidAmount).toLocaleString()}</TableCell>
                        <TableCell><Chip label={f.status} size="small" color={f.status === 'paid' ? 'success' : 'warning'} variant="soft"/></TableCell>
                        <TableCell align="right">
                          <Button 
                            variant="soft" size="small" startIcon={<CreditCard size={14}/>}
                            onClick={() => {setSelectedFee(f); setIsPayOpen(true);}}
                            sx={{ fontWeight: 700 }}
                          >
                            Record Payment
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      )}

      {/* Invite Dialog */}
      <Dialog open={isInviteOpen} onClose={() => setIsInviteOpen(false)} PaperProps={{ sx: { borderRadius: 5 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>Invite Institutional Member</DialogTitle>
        <Box component="form" onSubmit={handleSubmit(onInviteSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}><TextField fullWidth label="Email" {...register('email', { required: true })} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Password" type="password" {...register('password', { required: true })} /></Grid>
              <Grid item xs={12}>
                <TextField fullWidth select label="Role" defaultValue="STUDENT" {...register('role', { required: true })}>
                  <MenuItem value="STUDENT">Student</MenuItem>
                  <MenuItem value="FACULTY">Faculty</MenuItem>
                  <MenuItem value="ADMIN">Admin</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button onClick={() => setIsInviteOpen(false)}>Cancel</Button>
            <Button variant="contained" type="submit" disabled={submitting}>Send Invite</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Payment Dialog */}
      <Dialog open={isPayOpen} onClose={() => setIsPayOpen(false)} PaperProps={{ sx: { borderRadius: 5 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>Post Transaction</DialogTitle>
        <Box component="form" onSubmit={handleSubmit(handleRecordPayment)}>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>Recording payment for: <b>{selectedFee?.studentId?.email}</b></Typography>
            <Grid container spacing={2}>
              <Grid item xs={12}><TextField fullWidth label="Amount (₹)" type="number" {...register('amount', { required: true })} /></Grid>
              <Grid item xs={12}>
                <TextField fullWidth select label="Method" defaultValue="CASH" {...register('method', { required: true })}>
                  <MenuItem value="CASH">Cash</MenuItem>
                  <MenuItem value="TRANSFER">Bank Transfer</MenuItem>
                  <MenuItem value="ONLINE">Online Portal</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button onClick={() => setIsPayOpen(false)}>Close</Button>
            <Button variant="contained" type="submit" disabled={submitting}>Record Settlement</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default AdminPanel;
