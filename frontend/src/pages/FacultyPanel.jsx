import React, { useState, useEffect, useCallback } from 'react';
import { 
  Box, Typography, Paper, Grid, Button, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Checkbox, TextField, MenuItem, CircularProgress, Skeleton, 
  Avatar, Chip, IconButton, Alert, Divider
} from '@mui/material';
import { Save, Calendar, Search, History, CheckCircle, XCircle, RefreshCw, Award, BookOpen } from 'lucide-react';
import attendanceService from '../services/attendanceService';
import academicService from '../services/academicService';
import { useSnackbar } from 'notistack';
import { motion, AnimatePresence } from 'framer-motion';

const FacultyPanel = () => {
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [view, setView] = useState('ATTENDANCE'); // 'ATTENDANCE' or 'MARKS'
  const [mode, setMode] = useState('MARK'); // 'MARK' or 'HISTORY'
  
  const [subject, setSubject] = useState('65f12345678901234567890a'); // Dummy Subject ID
  const [examType, setExamType] = useState('INTERNAL');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [dataList, setDataList] = useState([]);
  const [search, setSearch] = useState('');
  const { enqueueSnackbar } = useSnackbar();

  // Load students or history records
  const loadData = useCallback(async () => {
    try {
      setFetching(true);
      if (view === 'ATTENDANCE') {
        if (mode === 'MARK') {
          const response = await attendanceService.getStudents({ limit: 50 });
          if (response.success) {
            setDataList(response.data.users.map(s => ({ ...s, present: true })));
          }
        } else {
          const response = await attendanceService.getDailyAttendance(subject, date);
          if (response.success) {
            setDataList(response.data.map(r => ({ _id: r.studentId._id, email: r.studentId.email, present: r.status === 'present' })));
          }
        }
      } else {
        // MARKS mode
        const response = await attendanceService.getStudents({ limit: 50 });
        if (response.success) {
          setDataList(response.data.users.map(s => ({ ...s, marks: 0 })));
        }
      }
    } catch (error) {
      enqueueSnackbar('Data retrieval failure', { variant: 'error' });
    } finally {
      setFetching(false);
    }
  }, [view, mode, subject, date, enqueueSnackbar]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const updateStudentValue = (id, field, value) => {
    setDataList(prev => prev.map(s => s._id === id ? { ...s, [field]: value } : s));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (view === 'ATTENDANCE') {
        const payload = dataList.map(s => ({
          student: s._id,
          subject,
          date: new Date(date).toISOString(),
          status: s.present ? 'PRESENT' : 'ABSENT'
        }));
        await academicService.markAttendance(payload);
        enqueueSnackbar('Attendance synchronized', { variant: 'success' });
      } else {
        const payload = dataList.map(s => ({
          studentId: s._id,
          subjectId: subject,
          examType,
          marks: Number(s.marks),
          maxMarks: 100
        }));
        await academicService.addMarks(payload);
        enqueueSnackbar('Marks uploaded successfully', { variant: 'success' });
      }
    } catch (error) {
      enqueueSnackbar('Submission failed', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const filteredData = dataList.filter(s => s.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <Box>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, gap: 2 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Faculty Control Center</Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
            <Chip 
              icon={<BookOpen size={14}/>} 
              label="Attendance" 
              onClick={() => {setView('ATTENDANCE'); setMode('MARK');}}
              color={view === 'ATTENDANCE' ? 'primary' : 'default'}
              sx={{ fontWeight: 700 }}
            />
            <Chip 
              icon={<Award size={14}/>} 
              label="Examination" 
              onClick={() => {setView('MARKS'); setMode('MARK');}}
              color={view === 'MARKS' ? 'primary' : 'default'}
              sx={{ fontWeight: 700 }}
            />
          </Box>
        </motion.div>
        
        <Box sx={{ display: 'flex', gap: 1, bgcolor: 'rgba(0,0,0,0.02)', p: 0.5, borderRadius: 3 }}>
          <Button 
            size="small" 
            variant={mode === 'MARK' ? 'contained' : 'text'} 
            onClick={() => setMode('MARK')}
            sx={{ borderRadius: 2.5, px: 3 }}
          >
            Entry
          </Button>
          <Button 
            size="small" 
            variant={mode === 'HISTORY' ? 'contained' : 'text'} 
            onClick={() => setMode('HISTORY')}
            sx={{ borderRadius: 2.5, px: 3, display: view === 'MARKS' ? 'none' : 'block' }}
          >
            Logs
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 3, borderRadius: 4, mb: 3, boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth select label="Course" value={subject}
              onChange={(e) => setSubject(e.target.value)}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            >
              <MenuItem value="65f12345678901234567890a">Computer Programming (CS101)</MenuItem>
              <MenuItem value="65f12345678901234567890b">Data Structures (CS102)</MenuItem>
            </TextField>
          </Grid>
          {view === 'MARKS' && (
            <Grid item xs={12} md={2}>
              <TextField
                fullWidth select label="Exam Type" value={examType}
                onChange={(e) => setExamType(e.target.value)}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
              >
                <MenuItem value="INTERNAL">Internal</MenuItem>
                <MenuItem value="EXTERNAL">External</MenuItem>
                <MenuItem value="LAB">Lab Session</MenuItem>
                <MenuItem value="PRACTICAL">Practical</MenuItem>
              </TextField>
            </Grid>
          )}
          <Grid item xs={12} md={view === 'MARKS' ? 2 : 3}>
            <TextField
              fullWidth type="date" label="Date" value={date}
              onChange={(e) => setDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />
          </Grid>
          <Grid item xs={12} md={3}>
            <TextField
              fullWidth placeholder="Filter students..." value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{ startAdornment: <Search size={18} style={{ marginRight: 10, color: '#64748b' }} /> }}
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <Button 
              fullWidth variant="contained" 
              startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Save size={20} />}
              onClick={handleSubmit}
              disabled={loading || fetching || dataList.length === 0}
              sx={{ borderRadius: 3, height: 56, fontWeight: 700 }}
            >
              Publish
            </Button>
          </Grid>
        </Grid>
      </Paper>

      <Paper sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Student Identity</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>
                  {view === 'ATTENDANCE' ? 'Status' : 'Score / 100'}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {fetching ? (
                [1, 2, 3, 4, 5].map(i => (
                  <TableRow key={i}>
                    <TableCell><Skeleton variant="text" width="60%" height={48} /></TableCell>
                    <TableCell align="center"><Skeleton variant="rectangular" width={60} height={30} sx={{ mx: 'auto' }} /></TableCell>
                  </TableRow>
                ))
              ) : (
                filteredData.map((student) => (
                  <TableRow key={student._id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ width: 34, height: 34, fontSize: 13, fontWeight: 700, bgcolor: 'primary.soft', color: 'primary.main' }}>
                          {student.email[0].toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{student.email}</Typography>
                          <Typography variant="caption" color="text.secondary">UID: {student._id.slice(-6).toUpperCase()}</Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      {view === 'ATTENDANCE' ? (
                        <Checkbox 
                          checked={student.present} 
                          onChange={() => updateStudentValue(student._id, 'present', !student.present)}
                          color="success"
                        />
                      ) : (
                        <TextField 
                          size="small"
                          type="number"
                          value={student.marks}
                          onChange={(e) => updateStudentValue(student._id, 'marks', e.target.value)}
                          sx={{ width: 80, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
};

export default FacultyPanel;
