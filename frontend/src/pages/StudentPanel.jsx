import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Grid, Paper, LinearProgress, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, CircularProgress 
} from '@mui/material';
import academicService from '../services/academicService';
import { useSnackbar } from 'notistack';

const StudentPanel = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const attendance = await academicService.getStudentAttendance();
        const marks = await academicService.getStudentMarks();
        setData({ attendance: attendance.data, marks: marks.data });
      } catch (error) {
        enqueueSnackbar('Failed to load academic records', { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [enqueueSnackbar]);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  if (!data) return <Typography>No records found.</Typography>;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>My Academic Progress</Typography>

      <Grid container spacing={3}>
        {/* Attendance Summary */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Subject-wise Attendance</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              {data.attendance.subjectWise.map((subject) => (
                <Box key={subject.subjectId}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{subject.name || 'Subject'}</Typography>
                    <Typography variant="body2" color="primary.main" sx={{ fontWeight: 700 }}>
                      {subject.percentage}%
                    </Typography>
                  </Box>
                  <LinearProgress 
                    variant="determinate" 
                    value={subject.percentage} 
                    sx={{ height: 8, borderRadius: 4, bgcolor: 'background.default' }}
                  />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Marks Summary */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 700 }}>Recent Assessments</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Subject</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Score</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {data.marks.map((record) => (
                    <TableRow key={record._id}>
                      <TableCell>{record.subject?.name || 'Subject'}</TableCell>
                      <TableCell>{record.marksObtained}/{record.maxMarks}</TableCell>
                      <TableCell>
                        <Chip 
                          label={record.marksObtained >= (record.maxMarks * 0.4) ? 'Pass' : 'Fail'} 
                          size="small" 
                          color={record.marksObtained >= (record.maxMarks * 0.4) ? 'success' : 'error'}
                          variant="soft"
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

export default StudentPanel;
