import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Grid, Paper, LinearProgress, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, CircularProgress, Skeleton, Alert
} from '@mui/material';
import academicService from '../services/academicService';
import { useSnackbar } from 'notistack';
import { motion } from 'framer-motion';

const StudentPanel = () => {
  const [data, setData] = useState({ attendance: null, marks: [] });
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const attendanceRes = await academicService.getStudentAttendance();
        const marksRes = await academicService.getStudentMarks();
        
        setData({ 
          attendance: attendanceRes.data, 
          marks: marksRes.data || [] 
        });
      } catch (error) {
        enqueueSnackbar('Failed to load academic records', { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [enqueueSnackbar]);

  if (loading) {
    return (
      <Box sx={{ py: 4 }}>
        <Skeleton variant="text" width={400} height={60} sx={{ mb: 4 }} />
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}><Skeleton variant="rectangular" height={300} sx={{ borderRadius: 4 }} /></Grid>
          <Grid item xs={12} md={6}><Skeleton variant="rectangular" height={300} sx={{ borderRadius: 4 }} /></Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <Box>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>My Academic Progress</Typography>
      </motion.div>

      <Grid container spacing={3}>
        {/* Attendance Summary */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Attendance Insights</Typography>
            {data.attendance?.subjectWise?.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                {data.attendance.subjectWise.map((subject) => (
                  <Box key={subject.subjectId}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>{subject.subjectId?.name || 'Subject'}</Typography>
                      <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>
                        {subject.percentage.toFixed(1)}%
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={subject.percentage} 
                      sx={{ 
                        height: 8, 
                        borderRadius: 4, 
                        bgcolor: 'rgba(0,0,0,0.03)',
                        '& .MuiLinearProgress-bar': { borderRadius: 4 }
                      }}
                    />
                  </Box>
                ))}
              </Box>
            ) : (
              <Alert severity="info" sx={{ borderRadius: 3 }}>No attendance data recorded yet.</Alert>
            )}
          </Paper>
        </Grid>

        {/* Marks Summary */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Assessment Records</Typography>
            {data.marks.length > 0 ? (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Outcome</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.marks.map((record) => (
                      <TableRow key={record._id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{record.subjectId?.name || 'Subject'}</Typography>
                          <Typography variant="caption" color="text.secondary">{record.examType}</Typography>
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>{record.marks}</TableCell>
                        <TableCell>
                          <Chip 
                            label={record.marks >= 40 ? 'Qualified' : 'Requires Review'} 
                            size="small" 
                            color={record.marks >= 40 ? 'success' : 'error'}
                            variant="soft"
                            sx={{ fontWeight: 700 }}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Alert severity="info" sx={{ borderRadius: 3 }}>No marks recorded yet.</Alert>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default StudentPanel;
