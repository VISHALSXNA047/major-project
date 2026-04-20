import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Grid, Paper, LinearProgress, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, CircularProgress, Skeleton, Avatar
} from '@mui/material';
import { Award, BookOpen, Clock, Activity, AlertCircle } from 'lucide-react';
import attendanceService from '../services/attendanceService';
import marksService from '../services/marksService';
import { useSnackbar } from 'notistack';

const StudentPanel = () => {
  const [data, setData] = useState({ attendance: null, marks: [] });
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchAcademicData = async () => {
      try {
        setLoading(true);
        const [attendanceRes, marksRes] = await Promise.all([
          attendanceService.getReport(),
          marksService.getStudentMarks()
        ]);
        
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
    fetchAcademicData();
  }, [enqueueSnackbar]);

  const StatsHeader = ({ title, value, icon, color }) => (
    <Paper sx={{ p: 2, borderRadius: 3, display: 'flex', alignItems: 'center', gap: 2, bgcolor: `${color}05`, border: `1px solid ${color}20` }}>
      <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: `${color}15`, color: color }}>
        {icon}
      </Box>
      <Box>
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{title}</Typography>
        <Typography variant="h6" sx={{ fontWeight: 800 }}>{value}</Typography>
      </Box>
    </Paper>
  );

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Academic Performance</Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatsHeader 
            title="Attendance Rate" 
            value={loading ? '...' : `${data.attendance?.overallPercentage || 0}%`} 
            icon={<Clock size={20}/>} 
            color="#3b82f6" 
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsHeader 
            title="CGPA Equivalent" 
            value={loading ? '...' : '8.42'} 
            icon={<Award size={20}/>} 
            color="#10b981" 
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Attendance Details */}
        <Grid item xs={12} lg={7}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
              <Activity size={20} color="#3b82f6" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Attendance Analysis</Typography>
            </Box>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {loading ? (
                [1, 2, 3].map(i => <Skeleton key={i} variant="rounded" height={60} sx={{ borderRadius: 3 }} />)
              ) : data.attendance?.subjectWise?.length > 0 ? (
                data.attendance.subjectWise.map((subject) => (
                  <Box key={subject.subjectId}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'text.primary' }}>
                        {subject.subjectId} {/* In real case use subject name if populated */}
                      </Typography>
                      <Typography variant="body2" color="primary.main" sx={{ fontWeight: 800 }}>
                        {subject.percentage}%
                      </Typography>
                    </Box>
                    <LinearProgress 
                      variant="determinate" 
                      value={subject.percentage} 
                      sx={{ 
                        height: 10, 
                        borderRadius: 5, 
                        bgcolor: '#f1f5f9',
                        '& .MuiLinearProgress-bar': { borderRadius: 5 }
                      }}
                    />
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      Attended: {subject.present} / {subject.total} Sessions
                    </Typography>
                  </Box>
                ))
              ) : (
                <Box sx={{ textAlign: 'center', py: 5 }}>
                  <Typography color="text.secondary">No attendance records found yet.</Typography>
                </Box>
              )}
            </Box>
          </Paper>
        </Grid>

        {/* Exam Results */}
        <Grid item xs={12} lg={5}>
          <Paper sx={{ p: 3, borderRadius: 4, height: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
              <BookOpen size={20} color="#8b5cf6" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Examination Results</Typography>
            </Box>

            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Subject</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.secondary' }}>Score</TableCell>
                    <TableCell sx={{ fontWeight: 700, color: 'text.secondary', textAlign: 'right' }}>Result</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    [1, 2, 3, 4].map(i => (
                      <TableRow key={i}>
                        <TableCell><Skeleton width={100} /></TableCell>
                        <TableCell><Skeleton width={50} /></TableCell>
                        <TableCell align="right"><Skeleton variant="rounded" width={60} height={24} /></TableCell>
                      </TableRow>
                    ))
                  ) : data.marks.length > 0 ? (
                    data.marks.map((record) => (
                      <TableRow key={record._id} hover>
                        <TableCell sx={{ fontWeight: 600 }}>{record.subjectId.slice(-6)}</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>{record.marks}%</TableCell>
                        <TableCell align="right">
                          <Chip 
                            label={record.marks >= 40 ? 'PASS' : 'FAIL'} 
                            size="small" 
                            sx={{ 
                              fontWeight: 800, 
                              fontSize: '0.65rem',
                              bgcolor: record.marks >= 40 ? '#ecfdf5' : '#fef2f2',
                              color: record.marks >= 40 ? '#10b981' : '#ef4444'
                            }}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} align="center" sx={{ py: 5 }}>
                        <Typography variant="body2" color="text.secondary">No marks posted yet.</Typography>
                      </TableCell>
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

export default StudentPanel;
