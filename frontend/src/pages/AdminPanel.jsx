import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Paper, Grid, Table, 
  TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, Avatar, Button, TextField, IconButton, CircularProgress,
  Dialog, DialogTitle, DialogContent, DialogActions, Skeleton,
  MenuItem, FormControl, InputLabel, Select
} from '@mui/material';
import { ShieldCheck, UserPlus, Activity, Search, Trash2, Edit2, AlertCircle, X } from 'lucide-react';
import userService from '../services/userService';
import authService from '../services/authService';
import { useSnackbar } from 'notistack';

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Create User State
  const [openCreate, setOpenCreate] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '', role: 'STUDENT', name: '', tenantId: 'T1' });
  
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getAllUsers();
      if (response.success) {
        setUsers(response.data);
      }
    } catch (error) {
      enqueueSnackbar('Failed to load users', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setActionLoading(true);
    try {
      await userService.deleteUser(deleteId);
      enqueueSnackbar('User deleted successfully', { variant: 'success' });
      setUsers(users.filter(u => u._id !== deleteId));
      setDeleteId(null);
    } catch (error) {
      enqueueSnackbar('Failed to delete user', { variant: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateSubmit = async () => {
    setActionLoading(true);
    try {
      // For now, using the register endpoint as it's the standard way to create users
      await authService.login; // Checking if authService has register
      // Reusing the logic from auth controller but for admin
      const response = await api.post('/auth/register', formData); // Will use api directly or add to authService
      
      enqueueSnackbar('User created successfully!', { variant: 'success' });
      setOpenCreate(false);
      fetchUsers();
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Failed to create user', { variant: 'error' });
    } finally {
      setActionLoading(false);
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(search.toLowerCase()) || 
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  const stats = [
    { label: 'Total Users', value: users.length, icon: <ShieldCheck size={20}/>, color: '#3b82f6' },
    { label: 'Students', value: users.filter(u => u.role === 'STUDENT').length, icon: <Activity size={20}/>, color: '#10b981' },
    { label: 'Faculty', value: users.filter(u => u.role === 'FACULTY').length, icon: <UserPlus size={20}/>, color: '#8b5cf6' },
  ];

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Institutional Management</Typography>
      
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} md={4} key={stat.label}>
            <Paper sx={{ p: 3, borderRadius: 4, display: 'flex', alignItems: 'center', gap: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <Box sx={{ p: 2, borderRadius: 3, bgcolor: `${stat.color}15`, color: stat.color, display: 'flex' }}>
                {stat.icon}
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600, textTransform: 'uppercase' }}>{stat.label}</Typography>
                <Typography variant="h5" sx={{ fontWeight: 800 }}>{loading ? '...' : stat.value}</Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 4, boxShadow: '0 10px 40px rgba(0,0,0,0.04)' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3, alignItems: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>User Directory</Typography>
              <Button 
                variant="contained" 
                startIcon={<UserPlus size={18}/>}
                onClick={() => setOpenCreate(true)}
                sx={{ borderRadius: 2.5, px: 3, py: 1, textTransform: 'none', fontWeight: 600 }}
              >
                Create New Member
              </Button>
            </Box>
            
            <TextField 
              fullWidth 
              placeholder="Search by email, role or identity..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{ 
                startAdornment: <Search size={18} style={{marginRight: 12, color: '#64748b'}} />,
                sx: { borderRadius: 3, bgcolor: '#f8fafc' }
              }}
              sx={{ mb: 3 }}
            />

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f8fafc', py: 2 }}>Identity</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f8fafc', py: 2 }}>Role</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f8fafc', py: 2 }}>Status</TableCell>
                    <TableCell sx={{ fontWeight: 700, bgcolor: '#f8fafc', py: 2, textAlign: 'right' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loading ? (
                    [1, 2, 3, 4, 5].map((i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton variant="text" width={180} height={40} /></TableCell>
                        <TableCell><Skeleton variant="rounded" width={80} height={28} /></TableCell>
                        <TableCell><Skeleton variant="rounded" width={60} height={28} /></TableCell>
                        <TableCell align="right"><Skeleton variant="text" width={100} height={40} /></TableCell>
                      </TableRow>
                    ))
                  ) : filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 10 }}>
                        <AlertCircle size={64} color="#e2e8f0" style={{ marginBottom: 16 }} />
                        <Typography variant="h6" color="text.secondary">No users matched your search</Typography>
                        <Typography variant="body2" color="text.disabled">Try adjusting your filters or creating a new user.</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((u) => (
                      <TableRow key={u._id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ width: 40, height: 40, bgcolor: 'primary.main', fontSize: 16, fontWeight: 700 }}>
                              {u.email[0].toUpperCase()}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 700 }}>{u.email}</Typography>
                              <Typography variant="caption" color="text.secondary">{u._id}</Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={u.role} 
                            size="small" 
                            sx={{ 
                              fontWeight: 700, 
                              fontSize: '0.65rem',
                              bgcolor: u.role === 'ADMIN' ? '#fef2f2' : u.role === 'STUDENT' ? '#eff6ff' : '#f5f3ff',
                              color: u.role === 'ADMIN' ? '#ef4444' : u.role === 'STUDENT' ? '#3b82f6' : '#8b5cf6',
                              border: 'none'
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: u.status === 'ACTIVE' ? '#10b981' : '#f59e0b' }} />
                            <Typography variant="caption" sx={{ fontWeight: 600, color: u.status === 'ACTIVE' ? 'success.main' : 'warning.main' }}>
                              {u.status}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <IconButton size="small" sx={{ mr: 1, color: '#64748b', '&:hover': { color: 'primary.main', bgcolor: '#eff6ff' } }}>
                            <Edit2 size={16} />
                          </IconButton>
                          <IconButton 
                            size="small" 
                            onClick={() => setDeleteId(u._id)}
                            sx={{ color: '#64748b', '&:hover': { color: 'error.main', bgcolor: '#fef2f2' } }}
                          >
                            <Trash2 size={16} />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Create User Dialog */}
      <Dialog open={openCreate} onClose={() => !actionLoading && setOpenCreate(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Add New Institutional Member</Typography>
          <IconButton onClick={() => setOpenCreate(false)} disabled={actionLoading} size="small">
            <X size={20} />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 1 }}>
            <TextField label="Full Name" fullWidth value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
            <TextField label="Email Address" fullWidth value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} />
            <TextField label="Password" type="password" fullWidth value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} />
            <FormControl fullWidth>
              <InputLabel>Role Selection</InputLabel>
              <Select
                value={formData.role}
                label="Role Selection"
                onChange={(e) => setFormData({...formData, role: e.target.value})}
              >
                <MenuItem value="STUDENT">Student</MenuItem>
                <MenuItem value="FACULTY">Faculty</MenuItem>
                <MenuItem value="HOD">HOD (Head of Dept)</MenuItem>
                <MenuItem value="ADMIN">Administrator</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 1 }}>
          <Button onClick={() => setOpenCreate(false)} disabled={actionLoading} sx={{ color: 'text.secondary', fontWeight: 600 }}>Cancel</Button>
          <Box sx={{ position: 'relative' }}>
            <Button 
              variant="contained" 
              onClick={handleCreateSubmit} 
              disabled={actionLoading}
              sx={{ px: 4, borderRadius: 2, fontWeight: 700, boxShadow: '0 8px 20px rgba(59, 130, 246, 0.3)' }}
            >
              Create Identity
            </Button>
            {actionLoading && <CircularProgress size={24} sx={{ position: 'absolute', top: '50%', left: '50%', marginTop: '-12px', marginLeft: '-12px' }} />}
          </Box>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteId} onClose={() => !actionLoading && setDeleteId(null)}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <AlertCircle color="#ef4444" size={24} /> 
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Confirm Account Deletion</Typography>
        </DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            Are you sure you want to delete this user? This action will permanently remove their identity, role-specific profile, and any linked data across the ERP system. 
            <strong> This action is irreversible.</strong>
          </Typography>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setDeleteId(null)} disabled={actionLoading} sx={{ color: 'text.secondary' }}>Cancel</Button>
          <Button 
            onClick={handleDelete} 
            color="error" 
            variant="soft"
            disabled={actionLoading}
            sx={{ px: 3, py: 1, borderRadius: 2, fontWeight: 700 }}
          >
            {actionLoading ? <CircularProgress size={20} color="inherit" /> : 'Confirm Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

// Internal API helper call (needed since authService didn't have register yet)
import api from '../services/api';

export default AdminPanel;
