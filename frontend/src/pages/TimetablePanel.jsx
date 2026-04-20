import React, { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Grid, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Tab, Tabs, Chip, Skeleton, Stack, CircularProgress
} from '@mui/material';
import { Clock, MapPin, User, CalendarDays, AlertCircle } from 'lucide-react';
import timetableService from '../services/timetableService';
import { useSnackbar } from 'notistack';

const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const timeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '01:00-02:00', '02:00-03:00', '03:00-04:00'];

const TimetablePanel = () => {
  const [activeDay, setActiveDay] = useState(0);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      setLoading(true);
      const response = await timetableService.getMyTimetable();
      if (response.success) {
        setSchedule(response.data);
      }
    } catch (error) {
      console.error(error);
      // Not showing a loud error because some users might not have a profile/batch set yet during setup
    } finally {
      setLoading(false);
    }
  };

  const getSlotContent = (day, time) => {
    return schedule.find(s => s.day === day && s.timeSlot === time);
  };

  return (
    <Box>
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Academic Timetable</Typography>
          <Typography variant="body2" color="text.secondary">Weekly institutional schedule and lecture allocations</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, bgcolor: '#eff6ff', px: 2, py: 1, borderRadius: 2, border: '1px solid #dbeafe' }}>
          <CalendarDays size={18} color="#3b82f6" />
          <Typography variant="caption" sx={{ fontWeight: 700, color: '#1e40af' }}>Semester 4 • Batch 2026</Typography>
        </Box>
      </Box>

      <Paper sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.04)' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Tabs 
            value={activeDay} 
            onChange={(e, v) => setActiveDay(v)} 
            variant="scrollable"
            scrollButtons="auto"
            sx={{ 
              px: 2,
              '& .MuiTabs-indicator': { height: 3, borderRadius: '3px 3px 0 0' }
            }}
          >
            {days.map((day, i) => (
              <Tab 
                key={day} 
                label={day} 
                sx={{ 
                  fontWeight: 700, 
                  py: 3, 
                  minWidth: 120,
                  fontSize: '0.85rem'
                }} 
              />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ p: { xs: 2, md: 4 } }}>
          <Grid container spacing={2}>
            {loading ? (
              [1, 2, 3, 4, 5, 6].map(i => (
                <Grid item xs={12} key={i}>
                  <Skeleton variant="rounded" height={80} sx={{ borderRadius: 3 }} />
                </Grid>
              ))
            ) : (
              timeSlots.map((slot) => {
                const content = getSlotContent(days[activeDay], slot);
                return (
                  <Grid item xs={12} key={slot}>
                    <Paper 
                      elevation={0}
                      sx={{ 
                        p: 2.5, 
                        borderRadius: 3, 
                        display: 'flex', 
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: { xs: 'flex-start', sm: 'center' },
                        gap: { xs: 2, sm: 4 },
                        border: '1px solid',
                        borderLeft: content ? '6px solid' : '1px solid',
                        borderColor: content ? 'primary.main' : '#f1f5f9',
                        bgcolor: content ? 'rgba(59, 130, 246, 0.02)' : 'transparent',
                        transition: 'all 0.2s',
                        '&:hover': {
                          bgcolor: content ? 'rgba(59, 130, 246, 0.05)' : '#f8fafc',
                          transform: 'translateX(4px)'
                        }
                      }}
                    >
                      <Box sx={{ minWidth: 120, display: 'flex', alignItems: 'center', gap: 1.5, color: '#64748b' }}>
                        <Clock size={16} strokeWidth={2.5} />
                        <Typography variant="body2" sx={{ fontWeight: 800, letterSpacing: 0.5 }}>{slot}</Typography>
                      </Box>
                      
                      {content ? (
                        <Box sx={{ flexGrow: 1, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 800, color: 'text.primary', mb: 0.5 }}>
                              {content.subjectId || 'Assigned Lecture'}
                            </Typography>
                            <Stack direction="row" spacing={3}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, color: '#64748b' }}>
                                <User size={14} />
                                <Typography variant="caption" sx={{ fontWeight: 500 }}>{content.facultyId || 'Faculty'}</Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, color: '#64748b' }}>
                                <MapPin size={14} />
                                <Typography variant="caption" sx={{ fontWeight: 700 }}>Rm {content.room}</Typography>
                              </Box>
                            </Stack>
                          </Box>
                          <Chip 
                            label="Confirmed" 
                            size="small" 
                            sx={{ 
                              bgcolor: '#ecfdf5', 
                              color: '#10b981', 
                              fontWeight: 800, 
                              fontSize: '0.65rem' 
                            }} 
                          />
                        </Box>
                      ) : (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <AlertCircle size={14} color="#94a3b8" />
                          <Typography variant="body2" color="#94a3b8" sx={{ fontWeight: 500 }}>
                            No session items scheduled
                          </Typography>
                        </Box>
                      )}
                    </Paper>
                  </Grid>
                );
              })
            )}
          </Grid>
        </Box>
      </Paper>
    </Box>
  );
};

export default TimetablePanel;
