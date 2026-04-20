import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Grid, Paper, LinearProgress, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, CircularProgress, Skeleton, Alert, Avatar
} from '@mui/material';
import academicService from '../services/academicService';
import { useSnackbar } from 'notistack';
import { motion } from 'framer-motion';
import { Award, BookOpen, CheckCircle2, TrendingUp } from 'lucide-react';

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
          <Grid item xs={12} md={6}><Skeleton variant="rectangular" height={400} sx={{ borderRadius: 6 }} /></Grid>
          <Grid item xs={12} md={6}><Skeleton variant="rectangular" height={400} sx={{ borderRadius: 6 }} /></Grid>
        </Grid>
      </Box>
    );
  }

  const getGradeColor = (grade) => {
    if (grade.startsWith('A')) return 'success';
    if (grade.startsWith('B')) return 'primary';
    if (grade.startsWith('C')) return 'warning';
    return 'error';
  };

  return (
    <Box>
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Student Achievement Record</Typography>
      </motion.div>

      <Grid container spacing={4}>
        {/* Attendance Insights */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 4, borderRadius: 6, boxShadow: '0 10px 40px rgba(0,0,0,0.02)', position: 'relative', overflow: 'hidden' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
              <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'primary.soft', color: 'primary.main' }}>
                <CheckCircle2 size={24} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>Participation Metrics</Typography>
            </Box>

            {data.attendance?.subjectWise?.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {data.attendance.subjectWise.map((subject) => (
                  <Box key={subject.subjectId}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>{subject.subjectId?.name || 'Academic Unit'}</Typography>
                        <Typography variant="caption" color="text.secondary">{subject.present} / {subject.total} Sessions</Typography>
                      </Box>
                      <Typography variant="h6" color="primary.main" sx={{ fontWeight: 800 }}>
                        {subject.percentage.toFixed(1)}%
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={subject.percentage} 
                      sx={{ 
                        height: 10, borderRadius: 5, bgcolor: 'rgba(0,0,0,0.03)',
                        '& .MuiLinearProgress-bar': { borderRadius: 5 }
                      }}
                    />
                  </Box>
                ))}
              </Box>
            ) : (
              <Alert severity="info" variant="outlined" sx={{ borderRadius: 4 }}>No attendance records found.</Alert>
            )}
          </Paper>
        </Grid>

        {/* Examination Results */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 4, borderRadius: 6, boxShadow: '0 10px 40px rgba(0,0,0,0.02)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
              <Box sx={{ p: 1, borderRadius: 2, bgcolor: 'secondary.soft', color: 'secondary.main' }}>
                <Award size={24} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>Academic Performance</Typography>
            </Box>

            {data.marks.length > 0 ? (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, opacity: 0.6 }}>Course</TableCell>
                      <TableCell align="center" sx={{ fontWeight: 700, opacity: 0.6 }}>Status</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, opacity: 0.6 }}>Grade</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {data.marks.map((record) => (
                      <TableRow key={record._id} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 700 }}>{record.subjectId?.name || 'Unit'}</Typography>
                          <Typography variant="caption" color="text.secondary">{record.examType} ({record.marks}/{record.maxMarks})</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Chip 
                            label={record.status} 
                            size="small" 
                            color={record.status === 'PASS' ? 'success' : 'error'}
                            variant="soft"
                            sx={{ fontWeight: 800, px: 1 }}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Avatar sx={{ 
                            width: 32, height: 32, 
                            bgcolor: `${getGradeColor(record.grade)}.soft`, 
                            color: `${getGradeColor(record.grade)}.main`,
                            fontSize: 14, fontWeight: 900,
                            ml: 'auto'
                          }}>
                            {record.grade}
                          </Avatar>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Alert severity="info" variant="outlined" sx={{ borderRadius: 4 }}>No assessment results published yet.</Alert>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default StudentPanel;
