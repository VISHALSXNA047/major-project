import React, { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Grid, Button, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Checkbox, TextField, MenuItem, CircularProgress, Avatar, Skeleton
} from '@mui/material';
import { Save, Calendar, CheckSquare, Users, BookOpen } from 'lucide-react';
import attendanceService from '../services/attendanceService';
import userService from '../services/userService';
import { useSnackbar } from 'notistack';

const FacultyPanel = () => {
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await userService.getAllUsers('STUDENT');
      if (response.success) {
        // Initialize students with 'present' status
        const initializedStudents = response.data.map(s => ({
          id: s._id,
          name: s.email.split('@')[0], // Fallback name from email
          roll: s._id.slice(-6).toUpperCase(),
          present: true
        }));
        setStudents(initializedStudents);
      }
    } catch (error) {
      enqueueSnackbar('Failed to load students', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const toggleAttendance = (id) => {
    setStudents(students.map(s => s.id === id ? { ...s, present: !s.present } : s));
  };

  const toggleAll = () => {
    const allPresent = students.every(s => s.present);
    setStudents(students.map(s => ({ ...s, present: !allPresent })));
  };

  const handleSubmit = async () => {
    if (!subject) return enqueueSnackbar('Please select a subject', { variant: 'warning' });
    
    setMarking(true);
    try {
      const payload = students.map(s => ({
        studentId: s.id,
        subjectId: subject, // In a real system, this should be a MongoDB ID
        date,
        status: s.present ? 'present' : 'absent'
      }));
      
      await attendanceService.markAttendance(payload);
      enqueueSnackbar('Attendance marked successfully!', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Failed to mark attendance', { variant: 'error' });
    } finally {
      setMarking(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Faculty Management</Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 4, borderRadius: 4, mb: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap', alignItems: 'center' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <BookOpen size={20} color="#3b82f6" />
                <TextField
                  select
                  label="Select Subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  sx={{ minWidth: 240, '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                >
                  <MenuItem value="65e123456789012345678901">Cloud Computing (CS-401)</MenuItem>
                  <MenuItem value="65e123456789012345678902">Data Structures (CS-201)</MenuItem>
                </TextField>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Calendar size={20} color="#3b82f6" />
                <TextField
                  type="date"
                  label="Attendance Date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                />
              </Box>

              <Button 
                variant="contained" 
                startIcon={marking ? <CircularProgress size={20} color="inherit" /> : <Save size={20} />}
                onClick={handleSubmit}
                disabled={marking || loading}
                sx={{ 
                  borderRadius: 3, 
                  height: 56, 
                  px: 4, 
                  ml: 'auto',
                  boxShadow: '0 8px 20px rgba(59, 130, 246, 0.3)',
                  fontWeight: 700
                }}
              >
                Submit Records
              </Button>
            </Box>
          </Paper>

          <Paper sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
            <Box sx={{ p: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center', bgcolor: '#f8fafc' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Users size={20} color="#64748b" />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Students Roll List</Typography>
              </Box>
              <Button 
                size="small" 
                onClick={toggleAll}
                startIcon={<CheckSquare size={16} />}
                sx={{ fontWeight: 600 }}
              >
                Toggle All
              </Button>
            </Box>
            
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: '#f8fafc' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Roll No</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Student Identity</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    [1, 2, 3, 4, 5].map(i => (
                      <TableRow key={i}>
                        <TableCell><Skeleton width={80} /></TableCell>
                        <TableCell><Skeleton width={200} /></TableCell>
                        <TableCell align="center"><Skeleton variant="circular" width={24} height={24} sx={{ mx: 'auto' }} /></TableCell>
                      </TableRow>
                    ))
                  ) : (
                    students.map((student) => (
                      <TableRow key={student.id} hover>
                        <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>#{student.roll}</TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ width: 32, height: 32, fontSize: 12, bgcolor: '#eff6ff', color: '#3b82f6' }}>{student.name[0].toUpperCase()}</Avatar>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>{student.name}</Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Checkbox 
                            checked={student.present} 
                            onChange={() => toggleAttendance(student.id)}
                            color="primary"
                            sx={{ '& .MuiSvgIcon-root': { borderRadius: 1 } }}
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
