import React from 'react';
import { Grid, Paper, Typography, Box, Card, CardContent, useTheme } from '@mui/material';
import { TrendingUp, Users, Calendar, Award } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';

const data = [
  { name: 'Mon', attendance: 85, marks: 78 },
  { name: 'Tue', attendance: 92, marks: 82 },
  { name: 'Wed', attendance: 88, marks: 85 },
  { name: 'Thu', attendance: 95, marks: 89 },
  { name: 'Fri', attendance: 90, marks: 84 },
];

const StatCard = ({ title, value, icon, color }) => (
  <Card sx={{ height: '100%', borderRadius: 4 }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>{title}</Typography>
          <Typography variant="h4" sx={{ mt: 1, fontWeight: 800 }}>{value}</Typography>
        </Box>
        <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: `${color}.light`, color: `${color}.main`, display: 'flex' }}>
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const theme = useTheme();

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Dashboard Overview</Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Overall Attendance" value="92%" icon={<Calendar size={24}/>} color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Pending Assignments" value="03" icon={<TrendingUp size={24}/>} color="secondary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Courses" value="06" icon={<Users size={24}/>} color="success" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Grade Point" value="8.4" icon={<Award size={24}/>} color="warning" />
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 4, height: 400 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Weekly Performance</Typography>
            <ResponsiveContainer width="100%" height="90%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorAtt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip />
                <Area type="monotone" dataKey="attendance" stroke={theme.palette.primary.main} fillOpacity={1} fill="url(#colorAtt)" />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 4, height: 400 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Recent Activity</Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {[1, 2, 3, 4].map((i) => (
                <Box key={i} sx={{ p: 2, borderRadius: 3, bgcolor: 'background.default', borderLeft: '4px solid', borderColor: 'primary.main' }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>Assignment Submitted</Typography>
                  <Typography variant="caption" color="text.secondary">Cloud Computing • 2 hours ago</Typography>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
