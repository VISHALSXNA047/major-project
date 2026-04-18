import React, { useState } from 'react';
import { 
  Box, Drawer, AppBar, Toolbar, List, Typography, Divider, 
  IconButton, ListItem, ListItemButton,ListItemIcon, ListItemText,
  useTheme, useMediaQuery, Avatar, Menu, MenuItem
} from '@mui/material';
import { 
  Menu as MenuIcon, 
  ChevronLeft, 
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  GraduationCap, 
  Clock, 
  Settings, 
  LogOut,
  Bell
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';

const drawerWidth = 260;

const Sidebar = ({ open, toggleDrawer }) => {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);

  const menuItems = [
    { text: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/dashboard', roles: ['ADMIN', 'HOD', 'FACULTY', 'STUDENT'] },
    { text: 'Users', icon: <Users size={20} />, path: '/users', roles: ['ADMIN', 'HOD'] },
    { text: 'Attendance', icon: <CalendarCheck size={20} />, path: '/attendance', roles: ['FACULTY', 'STUDENT'] },
    { text: 'Marks', icon: <GraduationCap size={20} />, path: '/marks', roles: ['FACULTY', 'STUDENT'] },
    { text: 'Timetable', icon: <Clock size={20} />, path: '/timetable', roles: ['ADMIN', 'HOD', 'FACULTY', 'STUDENT'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user?.role));

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: open ? drawerWidth : 80,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? drawerWidth : 80,
          boxSizing: 'border-box',
          transition: theme.transitions.create('width', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
          overflowX: 'hidden',
          backgroundColor: theme.palette.background.paper,
          borderRight: `1px solid ${theme.palette.divider}`,
        },
      }}
      open={open}
    >
      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: open ? 'space-between' : 'center' }}>
        {open && (
          <Typography variant="h6" sx={{ fontWeight: 800, background: 'linear-gradient(45deg, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ERP SAAS
          </Typography>
        )}
        <IconButton onClick={toggleDrawer}>
          {open ? <ChevronLeft /> : <MenuIcon />}
        </IconButton>
      </Box>
      <Divider />
      <List>
        {filteredMenu.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ display: 'block' }}>
            <ListItemButton
              onClick={() => navigate(item.path)}
              sx={{
                minHeight: 48,
                justifyContent: open ? 'initial' : 'center',
                px: 2.5,
                mx: 1,
                borderRadius: 2,
                mb: 0.5,
                backgroundColor: location.pathname === item.path ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                color: location.pathname === item.path ? 'primary.main' : 'text.secondary',
                '&:hover': { backgroundColor: 'rgba(59, 130, 246, 0.05)' },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: open ? 3 : 'auto',
                  justifyContent: 'center',
                  color: location.pathname === item.path ? 'primary.main' : 'text.secondary',
                }}
              >
                {item.icon}
              </ListItemIcon>
              {open && <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: 600 }} />}
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      <Box sx={{ mt: 'auto', p: 2 }}>
        <Divider sx={{ mb: 2 }} />
        <ListItemButton
          onClick={() => navigate('/settings')}
          sx={{ borderRadius: 2, color: 'text.secondary' }}
        >
          <ListItemIcon sx={{ color: 'inherit' }}><Settings size={20}/></ListItemIcon>
          {open && <ListItemText primary="Settings" />}
        </ListItemButton>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
