import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, List, ListItem, ListItemText, 
  ListItemIcon, Badge, Divider, CircularProgress,
  IconButton
} from '@mui/material';
import { Bell, Info, AlertTriangle, CheckCircle } from 'lucide-react';
import engagementService from '../../services/engagementService';

const NotificationFeed = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const response = await engagementService.getNotifications();
        setNotifications(response.data);
      } catch (error) {
        console.error('Failed to load notifications');
      } finally {
        setLoading(false);
      }
    };
    fetchNotifications();
  }, []);

  if (loading) return <Box sx={{ p: 2, textAlign: 'center' }}><CircularProgress size={20} /></Box>;

  return (
    <Box sx={{ width: 320, maxHeight: 400, overflow: 'auto' }}>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>Notifications</Typography>
        <Badge badgeContent={notifications.length} color="error" overlap="circular" />
      </Box>
      <Divider />
      <List sx={{ py: 0 }}>
        {notifications.map((note) => (
          <ListItem 
            key={note._id} 
            sx={{ 
              '&:hover': { bgcolor: 'background.default' },
              borderBottom: '1px solid',
              borderColor: 'divider'
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>
              <Info size={18} color="#3b82f6" />
            </ListItemIcon>
            <ListItemText 
              primary={note.title} 
              secondary={note.message} 
              primaryTypographyProps={{ fontWeight: 600, fontSize: '0.875rem' }}
              secondaryTypographyProps={{ fontSize: '0.75rem', noWrap: true }}
            />
          </ListItem>
        ))}
        {notifications.length === 0 && (
          <Box sx={{ p: 4, textAlign: 'center', color: 'text.disabled' }}>
            <Typography variant="body2">Clear for now!</Typography>
          </Box>
        )}
      </List>
    </Box>
  );
};

export default NotificationFeed;
