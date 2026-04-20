import React, { useEffect } from 'react';
import { 
  Grid, Paper, Typography, Box, Card, CardContent, 
  useTheme, Skeleton, List, ListItem, ListItemText, 
  ListItemIcon, IconButton, Divider, Chip 
} from '@mui/material';
import { Users, Award, Bell, CheckCircle, Megaphone, TrendingDown } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import userService from '../services/userService';
import notificationService from '../services/notificationService';
import useApi from '../hooks/useApi';
import { motion, AnimatePresence } from 'framer-motion';

const StatCard = ({ title, value, icon, color, loading }) => (
  <Card sx={{ height: '100%', borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
    <CardContent>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>{title}</Typography>
          {loading ? <Skeleton width={100} height={40} sx={{ mt: 1 }} /> : <Typography variant="h4" sx={{ mt: 1, fontWeight: 800 }}>{value}</Typography>}
        </Box>
        <Box sx={{ p: 1.5, borderRadius: 3, bgcolor: `${color}.light`, color: `${color}.main`, display: 'flex' }}>{icon}</Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const theme = useTheme();
  
  // Using useApi Hook for cleaner state management
  const { data: stats, loading: statsLoading, request: fetchStats } = useApi(userService.getStats);
  const { data: notifications, loading: notifyLoading, request: fetchFeed, setData: setNotifications } = useApi(notificationService.getMyFeed, { initialData: [] });
  const { request: markRead } = useApi(notificationService.markAsRead);

  useEffect(() => {
    fetchStats();
    fetchFeed();
  }, [fetchStats, fetchFeed]);

  const handleMarkRead = async (id) => {
    const success = await markRead(id);
    if (success) {
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    }
  };

  const chartData = stats?.roleStats?.map(item => ({ name: item._id, count: item.count })) || [];
  const getRoleCount = (role) => stats?.roleStats?.find(r => r._id === role)?.count || 0;

  return (
    <Box>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Institutional Monitoring</Typography>
      </motion.div>
      
      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Capacity" value={stats?.totalUsers || 0} icon={<Users size={22}/>} color="primary" loading={statsLoading} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Students" value={getRoleCount('STUDENT')} icon={<Award size={22}/>} color="success" loading={statsLoading} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Staff" value={getRoleCount('FACULTY') + getRoleCount('HOD')} icon={<Users size={22}/>} color="warning" loading={statsLoading} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Alerts" value={notifications?.filter(n => !n.isRead).length || 0} icon={<Bell size={22}/>} color="error" loading={notifyLoading} />
        </Grid>

        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 4, borderRadius: 5, height: 450, boxShadow: '0 10px 35px rgba(0,0,0,0.02)' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 800 }}>Roster Distribution</Typography>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip cursor={{ fill: 'rgba(0,0,0,0.01)' }} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }} />
                <Bar dataKey="count" fill={theme.palette.primary.main} radius={[8, 8, 0, 0]} barSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ borderRadius: 5, height: 450, boxShadow: '0 10px 35px rgba(0,0,0,0.02)', overflow: 'hidden' }}>
            <Box sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>Broadcasts</Typography>
              <Chip label={notifications?.length || 0} size="small" />
            </Box>
            <List sx={{ p: 1, maxHeight: 370, overflowY: 'auto' }}>
              <AnimatePresence>
                {notifications?.map((n) => (
                  <ListItem 
                    key={n._id} component={motion.li} layout
                    sx={{ 
                      borderRadius: 3, mb: 1, borderLeft: '4px solid', 
                      borderColor: n.isRead ? 'transparent' : 'primary.main',
                      bgcolor: n.isRead ? 'transparent' : 'primary.soft'
                    }}
                    secondaryAction={!n.isRead && <IconButton size="small" onClick={() => handleMarkRead(n._id)} color="primary"><CheckCircle size={16}/></IconButton>}
                  >
                    <ListItemIcon sx={{ minWidth: 40, color: 'primary.main' }}><Megaphone size={20}/></ListItemIcon>
                    <ListItemText primary={n.title} secondary={n.message} primaryTypographyProps={{ variant: 'body2', fontWeight: 700 }} secondaryTypographyProps={{ variant: 'caption' }} />
                  </ListItem>
                ))}
              </AnimatePresence>
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
