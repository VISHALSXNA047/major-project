import React, { useState } from 'react';
import { 
  Box, Typography, Paper, Grid, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Tab, Tabs, Chip
} from '@mui/material';
import { Clock, MapPin, User } from 'lucide-react';

const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const timeSlots = ['09:00-10:00', '10:00-11:00', '11:00-12:00', '01:00-02:00', '02:00-03:00', '03:00-04:00'];

const TimetablePanel = () => {
  const [activeDay, setActiveDay] = useState(0);

  // Mock data for demonstration
  const schedule = [
    { day: 'MONDAY', time: '09:00-10:00', subject: 'Cloud Computing', room: 'L-101', faculty: 'Dr. Smith' },
    { day: 'MONDAY', time: '10:00-11:00', subject: 'Data Structures', room: 'L-102', faculty: 'Dr. Jones' },
    { day: 'TUESDAY', time: '11:00-12:00', subject: 'Architecture', room: 'L-105', faculty: 'Dr. Wilson' },
  ];

  const getSlotContent = (day, time) => {
    return schedule.find(s => s.day === day && s.time === time);
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Academic Timetable</Typography>

      <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: 'background.paper' }}>
          <Tabs 
            value={activeDay} 
            onChange={(e, v) => setActiveDay(v)} 
            variant="scrollable"
            scrollButtons="auto"
            sx={{ px: 2 }}
          >
            {days.map((day, i) => (
              <Tab key={day} label={day} sx={{ fontWeight: 700, py: 3 }} />
            ))}
          </Tabs>
        </Box>

        <Box sx={{ p: 3 }}>
          <Grid container spacing={2}>
            {timeSlots.map((slot) => {
              const content = getSlotContent(days[activeDay], slot);
              return (
                <Grid item xs={12} key={slot}>
                  <Paper 
                    variant="outlined" 
                    sx={{ 
                      p: 2, 
                      borderRadius: 3, 
                      display: 'flex', 
                      alignItems: 'center',
                      gap: 3,
                      borderLeft: content ? '6px solid' : '1px solid',
                      borderColor: content ? 'primary.main' : 'divider',
                      bgcolor: content ? 'rgba(59, 130, 246, 0.02)' : 'transparent'
                    }}
                  >
                    <Box sx={{ minWidth: 120, display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                      <Clock size={16} />
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{slot}</Typography>
                    </Box>
                    
                    {content ? (
                      <Box sx={{ flexGrow: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 700 }}>{content.subject}</Typography>
                          <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                              <User size={14} />
                              <Typography variant="caption">{content.faculty}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                              <MapPin size={14} />
                              <Typography variant="caption">{content.room}</Typography>
                            </Box>
                          </Box>
                        </Box>
                        <Chip label="Ongoing" color="success" size="small" variant="soft" />
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.disabled" sx={{ fontStyle: 'italic' }}>
                        Free Slot / Break
                      </Typography>
                    )}
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Paper>
    </Box>
  );
};

export default TimetablePanel;
