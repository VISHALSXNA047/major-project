import React, { useEffect, useState, useCallback } from 'react';
import { 
  Box, Typography, Paper, Grid, Table, 
  TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, Avatar, Button, TextField, IconButton,
  CircularProgress, Tooltip as MuiTooltip, Skeleton
} from '@mui/material';
import { ShieldCheck, UserPlus, Activity, Search, Trash2, Edit3, RefreshCw } from 'lucide-react';
import userService from '../services/userService';
import { useSnackbar } from 'notistack';
import { motion, AnimatePresence } from 'framer-motion';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { enqueueSnackbar } = useSnackbar();

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const response = await userService.getUsers({ search });
      if (response.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      enqueueSnackbar('Failed to fetch users', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }, [search, enqueueSnackbar]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchUsers();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [fetchUsers]);

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await userService.deleteUser(userId);
        enqueueSnackbar('User deleted successfully', { variant: 'success' });
        fetchUsers();
      } catch (error) {
        enqueueSnackbar('Failed to delete user', { variant: 'error' });
      }
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      await userService.updateUser(userId, { status: newStatus });
      enqueueSnackbar(`User ${newStatus.toLowerCase()} successfully`, { variant: 'success' });
      fetchUsers();
    } catch (error) {
      enqueueSnackbar('Failed to update status', { variant: 'error' });
    }
  };

  return (
    <Box>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Institutional Management</Typography>
      </motion.div>
      
      <Grid container spacing={3}>
        {/* User Management */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 4, boxShadow: '0 10px 30px rgba(0,0,0,0.02)' }}>
            <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', mb: 3, gap: 2 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>User Directory</Typography>
                <Typography variant="body2" color="text.secondary">Manage system access and roles</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button 
                  variant="outlined" 
                  startIcon={<RefreshCw size={18} className={loading ? 'animate-spin' : ''}/>}
                  onClick={fetchUsers}
                  sx={{ borderRadius: 3 }}
                >
                  Sync
                </Button>
                <Button variant="contained" startIcon={<UserPlus size={18}/>} sx={{ borderRadius: 3 }}>
                  Invite Member
                </Button>
              </Box>
            </Box>
            
            <TextField 
              fullWidth 
              placeholder="Search by email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{ 
                startAdornment: <Search size={18} style={{marginRight: 10, color: '#64748b'}} />,
                endAdornment: loading ? <CircularProgress size={18} /> : null
              }}
              sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Identity</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700, textAlign: 'right' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <AnimatePresence mode="popLayout">
                    {loading && users.length === 0 ? (
                      [1, 2, 3].map((i) => (
                        <TableRow key={i}>
                          <TableCell><Skeleton variant="text" width={150} height={40}/></TableCell>
                          <TableCell><Skeleton variant="circular" width={60} height={30}/></TableCell>
                          <TableCell><Skeleton variant="text" width={80}/></TableCell>
                          <TableCell><Skeleton variant="text" width={100}/></TableCell>
                        </TableRow>
                      ))
                    ) : users.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} sx={{ textAlign: 'center', py: 8 }}>
                          <Typography variant="body1" color="text.secondary">No users found matching your search.</Typography>
                        </TableCell>
                      </TableRow>
                    ) : (
                      users.map((u) => (
                        <TableRow 
                          component={motion.tr}
                          layout
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          key={u._id} 
                          hover
                        >
                          <TableCell>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                              <Avatar sx={{ 
                                width: 36, 
                                height: 36, 
                                bgcolor: 'primary.main', 
                                color: 'white', 
                                fontSize: 14,
                                fontWeight: 700
                              }}>
                                {u.email[0].toUpperCase()}
                              </Avatar>
                              <Box>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>{u.email}</Typography>
                                <Typography variant="caption" color="text.secondary">ID: {u._id.slice(-6).toUpperCase()}</Typography>
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={u.role} 
                              size="small" 
                              sx={{ 
                                fontWeight: 700, 
                                bgcolor: u.role === 'ADMIN' ? 'error.light' : u.role === 'HOD' ? 'warning.light' : 'primary.light',
                                color: u.role === 'ADMIN' ? 'error.main' : u.role === 'HOD' ? 'warning.dark' : 'primary.main',
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip 
                              label={u.status} 
                              size="small" 
                              variant={u.status === 'ACTIVE' ? 'filled' : 'outlined'}
                              color={u.status === 'ACTIVE' ? 'success' : 'error'}
                              sx={{ fontWeight: 600 }}
                            />
                          </TableCell>
                          <TableCell sx={{ textAlign: 'right' }}>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                              <MuiTooltip title={u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}>
                                <IconButton 
                                  size="small" 
                                  onClick={() => handleStatusToggle(u._id, u.status)}
                                  color={u.status === 'ACTIVE' ? 'warning' : 'success'}
                                  sx={{ bgcolor: 'rgba(0,0,0,0.02)' }}
                                >
                                  <ShieldCheck size={18} />
                                </IconButton>
                              </MuiTooltip>
                              <IconButton size="small" sx={{ bgcolor: 'rgba(0,0,0,0.02)', color: 'primary.main' }}>
                                <Edit3 size={18} />
                              </IconButton>
                              <IconButton 
                                size="small" 
                                onClick={() => handleDeleteUser(u._id)}
                                sx={{ bgcolor: 'rgba(255,0,0,0.05)', color: 'error.main' }}
                              >
                                <Trash2 size={18} />
                              </IconButton>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminPanel;
