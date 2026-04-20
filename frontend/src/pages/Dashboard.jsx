import React, { useEffect, useState } from 'react';
import { Grid, Paper, Typography, Box, Card, CardContent, useTheme, Skeleton } from '@mui/material';
import { TrendingUp, Users, Calendar, Award, Bell } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import adminService from '../services/adminService';
import { useSnackbar } from 'notistack';

const data = [
  { name: 'Mon', attendance: 85, marks: 78 },
  { name: 'Tue', attendance: 92, marks: 82 },
  { name: 'Wed', attendance: 88, marks: 85 },
  { name: 'Thu', attendance: 95, marks: 89 },
  { name: 'Fri', attendance: 90, marks: 84 },
];

const StatCard = ({ title, value, icon, color, loading }) => (
  <Card sx={{ height: '100%', borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>{title}</Typography>
          {loading ? (
            <Skeleton width={80} height={40} />
          ) : (
            <Typography variant="h4" sx={{ mt: 1, fontWeight: 800 }}>{value}</Typography>
          )}
        </Box>
        <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: `${color}15`, color: `${color}.main`, display: 'flex' }}>
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const theme = useTheme();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await adminService.getDashboardStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Stats loading failed', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Institutional Overview</Typography>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Attendance" 
            value={`${stats?.attendance || 0}%`} 
            icon={<Calendar size={24}/>} 
            color="primary" 
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Pending tasks" 
            value={stats?.assignments || 0} 
            icon={<TrendingUp size={24}/>} 
            color="secondary" 
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Active Courses" 
            value={stats?.courses || 0} 
            icon={<Users size={24}/>} 
            color="success" 
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Grade Index" 
            value={stats?.gradePoint || 0} 
            icon={<Award size={24}/>} 
            color="warning" 
            loading={loading}
          />
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 4, height: 450, boxShadow: '0 10px 40px rgba(0,0,0,0.04)' }}>
            <Typography variant="h6" sx={{ mb: 4, fontWeight: 700 }}>Performance Analytics</Typography>
            <ResponsiveContainer width="100%" height="80%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorAtt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={theme.palette.primary.main} stopOpacity={0.15}/>
                    <stop offset="95%" stopColor={theme.palette.primary.main} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip 
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="attendance" 
                  stroke={theme.palette.primary.main} 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorAtt)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 4, height: 450, boxShadow: '0 10px 40px rgba(0,0,0,0.4)', overflow: 'hidden' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Bell size={20} color={theme.palette.primary.main} />
                <Typography variant="h6" sx={{ fontWeight: 700 }}>Recent Activity</Typography>
              </Box>
              <Chip label="Live" size="small" color="error" variant="soft" sx={{ fontWeight: 800, fontSize: '0.6rem' }} />
            </Box>
            
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              {loading ? (
                [1, 2, 3, 4].map(i => <Skeleton key={i} height={60} sx={{ borderRadius: 3 }} />)
              ) : (
                [1, 2, 3, 4].map((i) => (
                  <Box key={i} sx={{ 
                    p: 2, 
                    borderRadius: 3, 
                    bgcolor: '#f8fafc', 
                    borderLeft: '4px solid', 
                    borderColor: i % 2 === 0 ? 'primary.main' : 'secondary.main',
                    transition: 'transform 0.2s',
                    '&:hover': { transform: 'scale(1.02)', bgcolor: '#f1f5f9' }
                  }}>
                    <Typography variant="body2" sx={{ fontWeight: 800 }}>
                      {i % 2 === 0 ? 'New Assignment' : 'Attendance Marked'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {i % 2 === 0 ? 'Cloud Computing • 2 hrs ago' : 'Systems Design • 4 hrs ago'}
                    </Typography>
                  </Box>
                ))
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
