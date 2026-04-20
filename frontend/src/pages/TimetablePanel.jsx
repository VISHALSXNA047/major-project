import React, { useState, useEffect } from 'react';
import { 
  Box, Typography, Paper, Grid, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Tab, Tabs, Chip, Skeleton, Alert
} from '@mui/material';
import { Clock, MapPin, User, CalendarDays } from 'lucide-react';
import { useSelector } from 'react-redux';
import timetableService from '../services/timetableService';
import { useSnackbar } from 'notistack';
import { motion } from 'framer-motion';

const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const timeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '01:00-02:00', '02:00-03:00', '03:00-04:00'];

const TimetablePanel = () => {
  const [activeDay, setActiveDay] = useState(0);
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector(state => state.auth);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchTimetable = async () => {
      try {
        setLoading(true);
        // Assuming student has a 'batch' field in their profile or use a default for demo
        const batch = user?.profile?.academicDetails?.batch || '2026-CS-A'; 
        const response = await timetableService.getTimetable(batch);
        if (response.success) {
          setSchedule(response.data);
        }
      } catch (error) {
        enqueueSnackbar('Failed to load timetable', { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchTimetable();
  }, [user, enqueueSnackbar]);

  const getSlotContent = (day, time) => {
    return schedule.find(s => s.day === day && s.timeSlot === time);
  };

  return (
    <Box>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Institutional Schedule</Typography>
      </motion.div>

      <Paper sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Tabs 
            value={activeDay} 
            onChange={(e, v) => setActiveDay(v)} 
            variant="scrollable"
            scrollButtons="auto"
            sx={{ px: 2, '& .MuiTab-root': { minHeight: 64 } }}
          >
            {days.map((day, i) => (
              <Tab key={day} label={day} sx={{ fontWeight: 700 }} />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          {loading ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {[1, 2, 3, 4].map(i => <Skeleton key={i} variant="rectangular" height={80} sx={{ borderRadius: 3 }} />)}
            </Box>
          ) : (
            <Grid container spacing={2}>
              {timeSlots.map((slot) => {
                const content = getSlotContent(days[activeDay], slot);
                return (
                  <Grid item xs={12} key={slot}>
                    <Paper 
                      variant="outlined" 
                      sx={{ 
                        p: 2.5, 
                        borderRadius: 3, 
                        display: 'flex', 
                        alignItems: 'center',
                        gap: 4,
                        transition: 'all 0.3s ease',
                        borderLeft: content ? '6px solid' : '1px solid',
                        borderColor: content ? 'primary.main' : 'divider',
                        bgcolor: content ? 'rgba(59, 130, 246, 0.02)' : 'transparent',
                        '&:hover': { transform: content ? 'translateX(5px)' : 'none' }
                      }}
                    >
                      <Box sx={{ minWidth: 100, display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                        <Clock size={16} />
                        <Typography variant="body2" sx={{ fontWeight: 800 }}>{slot}</Typography>
                      </Box>
                      
                      {content ? (
                        <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box>
                            <Typography variant="h6" sx={{ fontWeight: 700 }}>{content.subjectId?.name || 'Academic Session'}</Typography>
                            <Box sx={{ display: 'flex', gap: 3, mt: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, color: 'text.secondary' }}>
                                <User size={14} />
                                <Typography variant="caption" sx={{ fontWeight: 600 }}>{content.facultyId?.email?.split('@')[0] || 'Faculty'}</Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, color: 'text.secondary' }}>
                                <MapPin size={14} />
                                <Typography variant="caption" sx={{ fontWeight: 600 }}>Room: {content.room}</Typography>
                              </Box>
                            </Box>
                          </Box>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.disabled" sx={{ fontStyle: 'italic', opacity: 0.7 }}>
                          Reserved for Self-Study / Break
                        </Typography>
                      )}
                    </Paper>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Box>
      </Paper>
    </Box>
  );
};

export default TimetablePanel;
