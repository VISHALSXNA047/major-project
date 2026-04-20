import React, { useEffect, useState } from 'react';
import { 
  Grid, Paper, Typography, Box, Card, CardContent, 
  useTheme, Skeleton, List, ListItem, ListItemText, 
  ListItemIcon, IconButton, Badge, Divider, Chip
} from '@mui/material';
import { TrendingUp, Users, Calendar, Award, Bell, CheckCircle, Info, Megaphone, Trash2 } from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer
} from 'recharts';
import userService from '../services/userService';
import notificationService from '../services/notificationService';
import { motion, AnimatePresence } from 'framer-motion';
import { useSnackbar } from 'notistack';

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
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const loadContent = async () => {
      try {
        setLoading(true);
        const [statsRes, notifyRes] = await Promise.all([
          userService.getStats(),
          notificationService.getMyFeed()
        ]);
        
        if (statsRes.success) setStats(statsRes.data);
        if (notifyRes.success) setNotifications(notifyRes.data);
      } catch (error) {
        console.error('Failed to sync content', error);
      } finally {
        setLoading(false);
      }
    };
    loadContent();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
      enqueueSnackbar('Announcement acknowledged', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar('Update failed', { variant: 'error' });
    }
  };

  const chartData = stats?.roleStats?.map(item => ({
    name: item._id,
    count: item.count
  })) || [{ name: 'ADMIN', count: 0 }, { name: 'HOD', count: 0 }, { name: 'FACULTY', count: 0 }, { name: 'STUDENT', count: 0 }];

  const getRoleCount = (role) => stats?.roleStats?.find(r => r._id === role)?.count || 0;

  return (
    <Box>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Institutional Monitoring</Typography>
      </motion.div>
      
      <Grid container spacing={3}>
        {/* Core Stats Section */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Capacity" value={stats?.totalUsers || 0} icon={<Users size={22}/>} color="primary" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Active Students" value={getRoleCount('STUDENT')} icon={<Award size={22}/>} color="success" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Total Staff" value={getRoleCount('FACULTY') + getRoleCount('HOD')} icon={<Users size={22}/>} color="warning" loading={loading} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="System Alerts" value={notifications.filter(n => !n.isRead).length} icon={<Bell size={22}/>} color="error" loading={loading} />
        </Grid>

        {/* Analytics Section */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 4, borderRadius: 5, height: 450, boxShadow: '0 10px 35px rgba(0,0,0,0.02)' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 800 }}>Roster Distribution</Typography>
            <Box sx={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.01)' }} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }} />
                  <Bar dataKey="count" fill={theme.palette.primary.main} radius={[8, 8, 0, 0]} barSize={45} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>

        {/* Notifications Sidebar */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 0, borderRadius: 5, height: 450, boxShadow: '0 10px 35px rgba(0,0,0,0.02)', overflow: 'hidden' }}>
            <Box sx={{ p: 3, bgcolor: 'rgba(0,0,0,0.01)', borderBottom: '1px solid rgba(0,0,0,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>Broadcasts</Typography>
              <Chip label={notifications.length} size="small" sx={{ fontWeight: 800, bgcolor: 'primary.soft', color: 'primary.main' }} />
            </Box>
            
            <List sx={{ p: 1, maxHeight: 370, overflowY: 'auto' }}>
              <AnimatePresence>
                {notifications.length === 0 ? (
                  <Box sx={{ textAlign: 'center', py: 10, opacity: 0.3 }}>
                    <Info size={48} style={{ marginBottom: 16 }} />
                    <Typography variant="body2">No active announcements</Typography>
                  </Box>
                ) : (
                  notifications.map((n) => (
                    <ListItem 
                      key={n._id}
                      component={motion.li}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      sx={{ 
                        borderRadius: 3, mb: 1, 
                        borderLeft: '4px solid', 
                        borderColor: n.isRead ? 'transparent' : 'primary.main',
                        bgcolor: n.isRead ? 'transparent' : 'rgba(59, 130, 246, 0.03)'
                      }}
                      secondaryAction={
                        !n.isRead && (
                          <IconButton size="small" onClick={() => handleMarkRead(n._id)} color="primary">
                            <CheckCircle size={16} />
                          </IconButton>
                        )
                      }
                    >
                      <ListItemIcon sx={{ minWidth: 40, color: 'primary.main' }}>
                        <Megaphone size={20} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={n.title} 
                        secondary={n.message} 
                        primaryTypographyProps={{ variant: 'body2', fontWeight: 700 }}
                        secondaryTypographyProps={{ variant: 'caption', sx: { display: 'block', mt: 0.5 } }}
                      />
                    </ListItem>
                  ))
                )}
              </AnimatePresence>
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
