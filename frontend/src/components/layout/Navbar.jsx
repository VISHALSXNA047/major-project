import React, { useState } from 'react';
import { 
  AppBar, Toolbar, Typography, IconButton, Box, Avatar, 
  Menu, MenuItem, Badge, Switch, useTheme 
} from '@mui/material';
import { Bell, Moon, Sun, User as UserIcon, LogOut } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import NotificationFeed from '../ui/NotificationFeed';

const Navbar = ({ toggleTheme, mode }) => {
  const theme = useTheme();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [anchorEl, setAnchorEl] = useState(null);
  const [noteAnchor, setNoteAnchor] = useState(null);

  const handleMenu = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = () => {
    dispatch(logout());
    window.location.href = '/login';
  };

  return (
    <AppBar 
      position="sticky" 
      elevation={0} 
      sx={{ 
        backgroundColor: 'rgba(255, 255, 255, 0.7)', 
        backdropFilter: 'blur(20px)',
        borderBottom: `1px solid ${theme.palette.divider}`,
        color: 'text.primary',
        zIndex: theme.zIndex.drawer + 1
      }}
    >
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        <Typography variant="h6" sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>
          Welcome back, <Box component="span" sx={{ color: 'primary.main' }}>{user?.name || 'User'}</Box>
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton onClick={toggleTheme} color="inherit">
            {mode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </IconButton>
          
          <IconButton color="inherit" onClick={(e) => setNoteAnchor(e.currentTarget)}>
            <Badge badgeContent={4} color="error">
              <Bell size={20} />
            </Badge>
          </IconButton>

          <Menu
            anchorEl={noteAnchor}
            open={Boolean(noteAnchor)}
            onClose={() => setNoteAnchor(null)}
            PaperProps={{
              sx: {
                mt: 1.5,
                boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                borderRadius: 4,
                overflow: 'hidden'
              }
            }}
          >
            <NotificationFeed />
          </Menu>

          <Box sx={{ ml: 2, display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={handleMenu}>
            <Avatar 
              sx={{ 
                width: 35, 
                height: 35, 
                bgcolor: 'primary.main',
                fontSize: 14,
                fontWeight: 700
              }}
            >
              {user?.name?.[0] || 'U'}
            </Avatar>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleClose}
            PaperProps={{
              sx: {
                mt: 1,
                boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
                borderRadius: 3,
                minWidth: 180
              }
            }}
          >
            <MenuItem onClick={handleClose}><UserIcon size={16} style={{marginRight: 10}}/> Profile</MenuItem>
            <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
              <LogOut size={16} style={{marginRight: 10}}/> Logout
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
