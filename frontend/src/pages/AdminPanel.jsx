import React, { useEffect, useState, useCallback } from 'react';
import { 
  Box, Typography, Paper, Grid, Table, 
  TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, Avatar, Button, TextField, IconButton,
  CircularProgress, Tooltip as MuiTooltip, Skeleton,
  Dialog, DialogTitle, DialogContent, DialogActions, MenuItem,
  Tabs, Tab, Divider
} from '@mui/material';
import { ShieldCheck, UserPlus, Search, Trash2, Edit3, RefreshCw, Mail, Lock, User as UserIcon, Wallet, CreditCard, CalendarDays, Clock, MapPin } from 'lucide-react';
import userService from '../services/userService';
import academicService from '../services/academicService';
import timetableService from '../services/timetableService';
import api from '../services/api';
import { useSnackbar } from 'notistack';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';

const AdminPanel = () => {
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { enqueueSnackbar } = useSnackbar();

  // Dialog States
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Resources for selectors
  const [facultyUsers, setFacultyUsers] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [users, setUsers] = useState([]);
  const [feeAccounts, setFeeAccounts] = useState([]);
  const [selectedFee, setSelectedFee] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      if (tab === 0) {
        const response = await userService.getUsers({ search });
        if (response.success) setUsers(response.data.users);
      } else if (tab === 1) {
        const response = await academicService.getAllFeeAccounts();
        if (response.success) setFeeAccounts(response.data);
      } else if (tab === 2) {
        const facRes = await userService.getUsers({ role: 'FACULTY' });
        if (facRes.success) setFacultyUsers(facRes.data.users);
        // Assuming subjects are available via api
        const subRes = await api.get('/academic/subjects'); // Placeholder endpoint
        if (subRes.data.success) setSubjects(subRes.data.data);
      }
    } catch (error) {
      enqueueSnackbar('Background synchronization failed', { variant: 'error' });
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

  const handleScheduleSubmit = async (data) => {
    setSubmitting(true);
    try {
      await timetableService.createSchedule({
        ...data,
        departmentId: '65f12345678901234567890c' // Dummy Dept ID
      });
      enqueueSnackbar('Schedule entry published', { variant: 'success' });
      setIsScheduleOpen(false);
      reset();
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Conflict detected in schedule', { variant: 'error' });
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
          <Tab icon={<UserIcon size={18}/>} iconPosition="start" label="Institutional Roster" sx={{ fontWeight: 700 }} />
          <Tab icon={<Wallet size={18}/>} iconPosition="start" label="Treasury" sx={{ fontWeight: 700 }} />
          <Tab icon={<CalendarDays size={18}/>} iconPosition="start" label="Resource Planner" sx={{ fontWeight: 700 }} />
        </Tabs>
      </Box>
      
      {tab === 0 && (
        <Paper sx={{ p: 3, borderRadius: 4, boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>Account Directory</Typography>
            <Button variant="contained" startIcon={<UserPlus size={18}/>} onClick={() => setIsInviteOpen(true)} sx={{ borderRadius: 3 }}>
              Add Member
            </Button>
          </Box>
          <TextField 
            fullWidth placeholder="Filter by email or role..." value={search} onChange={(e) => setSearch(e.target.value)}
            sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
          />
          <TableContainer>
            <Table>
              <TableHead><TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Candidate</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Access Tier</TableCell>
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
      )}

      {tab === 1 && (
        <Paper sx={{ p: 3, borderRadius: 4, boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 3 }}>Institutional Ledger</Typography>
          <TableContainer>
            <Table>
              <TableHead><TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Student</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Arrears</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Standing</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700 }}>Action</TableCell>
              </TableRow></TableHead>
              <TableBody>
                {feeAccounts.map((f) => (
                  <TableRow key={f._id} hover>
                    <TableCell><Typography variant="body2" sx={{ fontWeight: 700 }}>{f.studentId?.email}</Typography></TableCell>
                    <TableCell>₹{(f.totalAmount - f.paidAmount).toLocaleString()}</TableCell>
                    <TableCell><Chip label={f.status} size="small" color={f.status === 'paid' ? 'success' : 'warning'} variant="soft"/></TableCell>
                    <TableCell align="right">
                      <Button variant="soft" size="small" startIcon={<CreditCard size={14}/>} onClick={() => {setSelectedFee(f); setIsPayOpen(true);}}>
                        Record
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}

      {tab === 2 && (
        <Paper sx={{ p: 4, borderRadius: 4, boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>Institutional Scheduling</Typography>
              <Typography variant="body2" color="text.secondary">Prevent conflicts across resources</Typography>
            </Box>
            <Button variant="contained" color="secondary" startIcon={<Clock size={18}/>} onClick={() => setIsScheduleOpen(true)} sx={{ borderRadius: 3 }}>
              Publish Slot
            </Button>
          </Box>
          <Alert severity="info" sx={{ borderRadius: 3, mb: 3 }}>
            All published schedules are automatically synchronized with student/faculty dashboards.
          </Alert>
          <Divider sx={{ mb: 3 }} />
          <Typography variant="body2" color="text.disabled" sx={{ textAlign: 'center', py: 8 }}>
            Global institution-wide calendar view currently under construction.
          </Typography>
        </Paper>
      )}

      {/* Invite Member Dialog */}
      <Dialog open={isInviteOpen} onClose={() => setIsInviteOpen(false)} PaperProps={{ sx: { borderRadius: 5, width: 450 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>Invite Institution Member</DialogTitle>
        <Box component="form" onSubmit={handleSubmit(onInviteSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}><TextField fullWidth label="Official Email" {...register('email', { required: true })} /></Grid>
              <Grid item xs={12}><TextField fullWidth label="Access Secret" type="password" {...register('password', { required: true })} /></Grid>
              <Grid item xs={12}>
                <TextField fullWidth select label="Role Allocation" defaultValue="STUDENT" {...register('role', { required: true })}>
                  <MenuItem value="STUDENT">Student</MenuItem>
                  <MenuItem value="FACULTY">Faculty</MenuItem>
                  <MenuItem value="ADMIN">Administrator</MenuItem>
                </TextField>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button onClick={() => setIsInviteOpen(false)}>Discard</Button>
            <Button variant="contained" type="submit" disabled={submitting}>Grant Access</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Resource Planner Dialog */}
      <Dialog open={isScheduleOpen} onClose={() => setIsScheduleOpen(false)} PaperProps={{ sx: { borderRadius: 5, width: 500 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>Publish Academic Slot</DialogTitle>
        <Box component="form" onSubmit={handleSubmit(handleScheduleSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField fullWidth select label="Academic Subject" {...register('subjectId', { required: true })}>
                  <MenuItem value="65f12345678901234567890a">CS101: Programming</MenuItem>
                  <MenuItem value="65f12345678901234567890b">CS102: Data Structures</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth select label="Assigned Faculty" {...register('facultyId', { required: true })}>
                  {facultyUsers.map(f => (
                    <MenuItem key={f._id} value={f._id}>{f.email}</MenuItem>
                  ))}
                  <MenuItem value="65f12345678901234567890d">Manual Entry (Demo)</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth select label="Target Batch" defaultValue="2026-CS-A" {...register('batch', { required: true })}>
                  <MenuItem value="2026-CS-A">2026-CS-A</MenuItem>
                  <MenuItem value="2026-CS-B">2026-CS-B</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}><TextField fullWidth label="Assigned Room" {...register('room', { required: true })} /></Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth select label="Day" defaultValue="MONDAY" {...register('day', { required: true })}>
                  {['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'].map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField fullWidth select label="Time Slot" defaultValue="09:00-10:00" {...register('timeSlot', { required: true })}>
                  {['09:00-10:00', '10:00-11:00', '11:00-12:00', '01:00-02:00', '02:00-03:00', '03:00-04:00'].map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
                </TextField>
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ p: 3, pt: 0 }}>
            <Button onClick={() => setIsScheduleOpen(false)}>Cancel</Button>
            <Button variant="contained" color="secondary" type="submit" disabled={submitting}>Commit Slot</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};

export default AdminPanel;
