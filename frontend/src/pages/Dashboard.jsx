import React, { useEffect, useState } from 'react';
import { Grid, Paper, Typography, Box, Card, CardContent, useTheme, Skeleton } from '@mui/material';
import { TrendingUp, Users, Calendar, Award } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import userService from '../services/userService';
import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon, color, loading }) => (
  <Card sx={{ height: '100%', borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>{title}</Typography>
          {loading ? (
            <Skeleton width={100} height={40} sx={{ mt: 1 }} />
          ) : (
            <Typography variant="h4" sx={{ mt: 1, fontWeight: 800 }}>{value}</Typography>
          )}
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
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await userService.getStats();
        if (response.success) {
          setStats(response.data);
        }
      } catch (error) {
        console.error('Failed to fetch stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Format chart data based on role stats or fallback to dummy for visualization
  const chartData = stats?.roleStats?.map(item => ({
    name: item._id,
    count: item.count
  })) || [
    { name: 'ADMIN', count: 0 },
    { name: 'HOD', count: 0 },
    { name: 'FACULTY', count: 0 },
    { name: 'STUDENT', count: 0 },
  ];

  const getRoleCount = (role) => stats?.roleStats?.find(r => r._id === role)?.count || 0;

  return (
    <Box>
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Institutional Insights</Typography>
      </motion.div>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Total Users" 
            value={stats?.totalUsers || 0} 
            icon={<Users size={24}/>} 
            color="primary" 
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Active Students" 
            value={getRoleCount('STUDENT')} 
            icon={<Award size={24}/>} 
            color="success" 
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Faculty Base" 
            value={getRoleCount('FACULTY') + getRoleCount('HOD')} 
            icon={<Calendar size={24}/>} 
            color="warning" 
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard 
            title="Suspended" 
            value={stats?.statusStats?.find(s => s._id === 'SUSPENDED')?.count || 0} 
            icon={<TrendingUp size={24}/>} 
            color="error" 
            loading={loading}
          />
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 3, borderRadius: 4, height: 400, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>Distribution by Role</Typography>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                />
                <Bar 
                  dataKey="count" 
                  fill={theme.palette.primary.main} 
                  radius={[6, 6, 0, 0]} 
                  barSize={40}
                  animationBegin={200}
                />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, borderRadius: 4, height: 400, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 700 }}>System Status</Typography>
            <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 3 }}>
              {stats?.statusStats?.map(status => (
                <Box key={status._id}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{status._id}</Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>{status.count}</Typography>
                  </Box>
                  <Box sx={{ 
                    width: '100%', 
                    height: 8, 
                    borderRadius: 4, 
                    bgcolor: 'rgba(0,0,0,0.05)',
                    overflow: 'hidden'
                  }}>
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(status.count / stats.totalUsers) * 100}%` }}
                      transition={{ duration: 1, delay: 0.5 }}
                      style={{ 
                        height: '100%', 
                        backgroundColor: status._id === 'ACTIVE' ? theme.palette.success.main : theme.palette.error.main 
                      }}
                    />
                  </Box>
                </Box>
              ))}
              {loading && [1, 2].map(i => <Skeleton key={i} height={40} />)}
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
