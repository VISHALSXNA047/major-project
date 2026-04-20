import React, { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Grid, Button, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Checkbox, TextField, MenuItem, CircularProgress, Skeleton, Avatar
} from '@mui/material';
import { Save, Calendar, Search, Users } from 'lucide-react';
import academicService from '../services/academicService';
import userService from '../services/userService';
import { useSnackbar } from 'notistack';
import { motion } from 'framer-motion';

const FacultyPanel = () => {
  const [loading, setLoading] = useState(false);
  const [fetchingStudents, setFetchingStudents] = useState(true);
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const { enqueueSnackbar } = useSnackbar();

  // Load students for the attendance sheet
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setFetchingStudents(true);
        const response = await userService.getUsers({ role: 'STUDENT', limit: 50 });
        if (response.success) {
          // Add 'present' field to each student object for UI state
          const studentList = response.data.users.map(s => ({
            ...s,
            present: true
          }));
          setStudents(studentList);
        }
      } catch (error) {
        enqueueSnackbar('Failed to load students list', { variant: 'error' });
      } finally {
        setFetchingStudents(false);
      }
    };
    fetchStudents();
  }, [enqueueSnackbar]);

  const toggleAttendance = (id) => {
    setStudents(prev => prev.map(s => s._id === id ? { ...s, present: !s.present } : s));
  };

  const handleBulkToggle = (status) => {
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
      
      await academicService.markAttendance(payload);
      enqueueSnackbar('Attendance submitted successfully!', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Failed to mark attendance', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(s => 
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Attendance Management</Typography>
      </motion.div>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 4, mb: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  select
                  label="Subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                >
                  <MenuItem value="CS101">Computer Programming</MenuItem>
                  <MenuItem value="CS102">Data Structures</MenuItem>
                  <MenuItem value="CS103">Cloud Computing</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} md={3}>
                <TextField
                  fullWidth
                  type="date"
                  label="Date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Filter students by email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  InputProps={{ startAdornment: <Search size={18} style={{ marginRight: 10 }} /> }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />
              </Grid>
              <Grid item xs={12} md={2}>
                <Button 
                  fullWidth
                  variant="contained" 
                  startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Save size={20} />}
                  onClick={handleSubmit}
                  disabled={loading || fetchingStudents}
                  sx={{ borderRadius: 3, height: 56, fontWeight: 700 }}
                >
                  Save
                </Button>
              </Grid>
            </Grid>
          </Paper>

          <Paper sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: 'rgba(0,0,0,0.01)' }}>
              <Typography variant="subtitle2" color="text.secondary">
                {filteredStudents.length} Students Loaded
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button size="small" onClick={() => handleBulkToggle(true)}>Mark All Present</Button>
                <Button size="small" color="error" onClick={() => handleBulkToggle(false)}>Mark All Absent</Button>
              </Box>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Student Information</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Presence</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {fetchingStudents ? (
                    [1, 2, 3, 4, 5].map(i => (
                      <TableRow key={i}>
                        <TableCell><Skeleton variant="text" width="60%" height={40} /></TableCell>
                        <TableCell align="center"><Skeleton variant="circular" width={24} height={24} sx={{ mx: 'auto' }} /></TableCell>
                      </TableRow>
                    ))
                  ) : (
                    filteredStudents.map((student) => (
                      <TableRow key={student._id} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ width: 32, height: 32, fontSize: 14 }}>{student.email[0].toUpperCase()}</Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>{student.email}</Typography>
                              <Typography variant="caption" color="text.secondary">UID: {student._id.slice(-6).toUpperCase()}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Checkbox 
                            checked={student.present} 
                            onChange={() => toggleAttendance(student._id)}
                            color="success"
                            sx={{ '& .MuiSvgIcon-root': { fontSize: 28 } }}
                          />
                        </TableCell>
                      </TableRow>
                    ))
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
