import React, { useState, useEffect, useCallback } from 'react';
import { 
  Box, Typography, Paper, Grid, Button, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Checkbox, TextField, MenuItem, CircularProgress, Skeleton, 
  Avatar, Chip, IconButton, Alert
} from '@mui/material';
import { Save, Calendar, Search, History, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import attendanceService from '../services/attendanceService';
import { useSnackbar } from 'notistack';
import { motion, AnimatePresence } from 'framer-motion';

const FacultyPanel = () => {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [mode, setMode] = useState('MARK'); // 'MARK' or 'HISTORY'
  const [subject, setSubject] = useState('CS101');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const { enqueueSnackbar } = useSnackbar();

  // Load students or history records
  const loadData = useCallback(async () => {
    try {
      setFetching(true);
      if (mode === 'MARK') {
        const response = await attendanceService.getStudents({ limit: 100 });
        if (response.success) {
          setStudents(response.data.users.map(s => ({
            ...s,
            present: true // Default to present for new marking
          })));
        }
      } else {
        const response = await attendanceService.getDailyAttendance(subject, date);
        if (response.success) {
          setStudents(response.data.map(record => ({
            _id: record.studentId._id,
            email: record.studentId.email,
            present: record.status === 'present'
          })));
        }
      }
    } catch (error) {
      enqueueSnackbar('Failed to load data from server', { variant: 'error' });
    } finally {
      setFetching(false);
    }
  }, [mode, subject, date, enqueueSnackbar]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const toggleAttendance = (id) => {
    if (mode === 'HISTORY') return; // History is read-only in this simple view
    setStudents(prev => prev.map(s => s._id === id ? { ...s, present: !s.present } : s));
  };

  const handleBulkToggle = (status) => {
    if (mode === 'HISTORY') return;
    setStudents(prev => prev.map(s => ({ ...s, present: status })));
  };

  const handleSubmit = async () => {
    if (!subject) return enqueueSnackbar('Please select a subject', { variant: 'warning' });
    
    setLoading(true);
    try {
      const payload = students.map(s => ({
        student: s._id,
        subject,
        date: new Date(date).toISOString(),
        status: s.present ? 'PRESENT' : 'ABSENT'
      }));
      
      await attendanceService.markAttendance(payload);
      enqueueSnackbar('Attendance synchronized successfully', { variant: 'success' });
      setMode('HISTORY'); // Switch to history to view saved data
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Synchronization failed', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const filteredData = students.filter(s => 
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Institutional Attendance</Typography>
          <Typography variant="body2" color="text.secondary">Participation tracking & historical logs</Typography>
        </motion.div>
        
        <Box sx={{ display: 'flex', gap: 1, bgcolor: 'rgba(0,0,0,0.02)', p: 0.5, borderRadius: 3 }}>
          <Button 
            size="small" 
            variant={mode === 'MARK' ? 'contained' : 'text'} 
            onClick={() => setMode('MARK')}
            sx={{ borderRadius: 2.5, px: 3 }}
          >
            Mark
          </Button>
          <Button 
            size="small" 
            variant={mode === 'HISTORY' ? 'contained' : 'text'} 
            onClick={() => setMode('HISTORY')}
            sx={{ borderRadius: 2.5, px: 3 }}
          >
            History
          </Button>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 4, mb: 3, boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  select
                  label="Academic Course"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                >
                  <MenuItem value="CS101">CS101: Computer Programming</MenuItem>
                  <MenuItem value="CS102">CS102: Data Structures</MenuItem>
                  <MenuItem value="CS103">CS103: Cloud Computing</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  type="date"
                  label="Session Date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Filter student list..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  InputProps={{ startAdornment: <Search size={18} style={{ marginRight: 10, color: '#64748b' }} /> }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                {mode === 'MARK' ? (
                  <Button 
                    fullWidth
                    variant="contained" 
                    startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Save size={20} />}
                    onClick={handleSubmit}
                    disabled={loading || fetching || students.length === 0}
                    sx={{ borderRadius: 3, height: 56, fontWeight: 700 }}
                  >
                    Sync
                  </Button>
                ) : (
                  <Button 
                    fullWidth
                    variant="outlined" 
                    startIcon={<RefreshCw size={20} className={fetching ? 'animate-spin' : ''} />}
                    onClick={loadData}
                    disabled={fetching}
                    sx={{ borderRadius: 3, height: 56, fontWeight: 700 }}
                  >
                    Reload
                  </Button>
                )}
              </Grid>
            </Grid>
          </Paper>

          <Paper sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
            <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                  {mode === 'MARK' ? 'Mark Attendance Sheet' : 'Historical Records'}
                </Typography>
                {fetching && <CircularProgress size={16} />}
              </Box>
              {mode === 'MARK' && (
                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button size="small" variant="soft" color="success" onClick={() => handleBulkToggle(true)}>All Present</Button>
                  <Button size="small" variant="soft" color="error" onClick={() => handleBulkToggle(false)}>All Absent</Button>
                </Box>
              )}
            </Box>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, width: '60%' }}>Student Candidate</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Presence Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {fetching ? (
                    [1, 2, 3, 4, 5].map(i => (
                      <TableRow key={i}>
                        <TableCell><Skeleton variant="text" width="60%" height={48} /></TableCell>
                        <TableCell align="center"><Skeleton variant="circular" width={24} height={24} sx={{ mx: 'auto' }} /></TableCell>
                      </TableRow>
                    ))
                  ) : filteredData.length > 0 ? (
                    <AnimatePresence mode="popLayout">
                      {filteredData.map((student) => (
                        <TableRow 
                          key={student._id} 
                          component={motion.tr}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          hover
                        >
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Avatar sx={{ width: 34, height: 34, fontSize: 14, fontWeight: 700, bgcolor: 'primary.light', color: 'primary.main' }}>
                                {student.email[0].toUpperCase()}
                              </Avatar>
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>{student.email}</Typography>
                                <Typography variant="caption" color="text.secondary">ID: {student._id.slice(-8).toUpperCase()}</Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell align="center">
                            {mode === 'MARK' ? (
                              <Checkbox 
                                checked={student.present} 
                                onChange={() => toggleAttendance(student._id)}
                                color="success"
                                sx={{ '& .MuiSvgIcon-root': { fontSize: 26 } }}
                              />
                            ) : (
                              <Chip 
                                icon={student.present ? <CheckCircle size={14} /> : <XCircle size={14} />}
                                label={student.present ? 'Present' : 'Absent'} 
                                color={student.present ? 'success' : 'error'} 
                                variant={student.present ? 'filled' : 'soft'}
                                size="small"
                                sx={{ fontWeight: 700, minWidth: 90 }}
                              />
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </AnimatePresence>
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} align="center" sx={{ py: 12 }}>
                        <Box sx={{ opacity: 0.3 }}>
                          <Calendar size={64} style={{ marginBottom: 16 }} />
                        </Box>
                        <Typography variant="h6" color="text.secondary">No students found for this session.</Typography>
                        <Typography variant="body2" color="text.disabled">Try adjusting filters or reloading the page.</Typography>
                      </TableRow>
                    )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default FacultyPanel;
