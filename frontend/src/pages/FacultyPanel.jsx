import React, { useState } from 'react';
import { 
  Box, Typography, Paper, Grid, Button, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Checkbox, TextField, MenuItem, CircularProgress
} from '@mui/material';
import { Save, Calendar } from 'lucide-react';
import academicService from '../services/academicService';
import { useSnackbar } from 'notistack';

const FacultyPanel = () => {
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const { enqueueSnackbar } = useSnackbar();

  // Mock student list for demonstration
  const [students, setStudents] = useState([
    { id: 'S1', name: 'John Doe', roll: 'CS001', present: true },
    { id: 'S2', name: 'Jane Smith', roll: 'CS002', present: true },
    { id: 'S3', name: 'Bob Wilson', roll: 'CS003', present: false },
  ]);

  const toggleAttendance = (id) => {
    setStudents(students.map(s => s.id === id ? { ...s, present: !s.present } : s));
  };

  const handleSubmit = async () => {
    if (!subject) return enqueueSnackbar('Please select a subject', { variant: 'warning' });
    
    setLoading(true);
    try {
      const payload = students.map(s => ({
        student: s.id,
        subject,
        date,
        status: s.present ? 'PRESENT' : 'ABSENT'
      }));
      
      await academicService.markAttendance(payload);
      enqueueSnackbar('Attendance marked successfully!', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Failed to mark attendance', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Faculty Management</Typography>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 4, mb: 3 }}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'flex-end' }}>
              <TextField
                select
                label="Select Subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                sx={{ minWidth: 200 }}
              >
                <MenuItem value="Cloud-1">Cloud Computing</MenuItem>
                <MenuItem value="DS-2">Data Structures</MenuItem>
              </TextField>

              <TextField
                type="date"
                label="Attendance Date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
              />

              <Button 
                variant="contained" 
                startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Save size={20} />}
                onClick={handleSubmit}
                disabled={loading}
                sx={{ borderRadius: 3, height: 56, px: 4 }}
              >
                Submit Attendance
              </Button>
            </Box>
          </Paper>

          <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: 'background.default' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Roll No</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Student Name</TableCell>
                    <TableCell align="center" sx={{ fontWeight: 700 }}>Status (Present/Absent)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {students.map((student) => (
                    <TableRow key={student.id} hover>
                      <TableCell sx={{ fontWeight: 600 }}>{student.roll}</TableCell>
                      <TableCell>{student.name}</TableCell>
                      <TableCell align="center">
                        <Checkbox 
                          checked={student.present} 
                          onChange={() => toggleAttendance(student.id)}
                          color="primary"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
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
