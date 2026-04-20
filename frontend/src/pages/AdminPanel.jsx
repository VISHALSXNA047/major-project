import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Paper, Grid, Table, 
  TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, Avatar, Button, TextField
} from '@mui/material';
import { ShieldCheck, UserPlus, Activity, Search } from 'lucide-react';

const AdminPanel = () => {
  // Mock administrative data
  const users = [
    { name: 'Dr. Alice Smith', role: 'HOD', status: 'ACTIVE', dept: 'Computer Science' },
    { name: 'Prof. Bob Jones', role: 'FACULTY', status: 'ACTIVE', dept: 'Information Tech' },
    { name: 'Charlie Dave', role: 'STUDENT', status: 'ACTIVE', dept: 'Computer Science' },
  ];

  const logs = [
    { action: 'ADMIN_OVERRIDE', target: 'Marks-CS401', user: 'Admin-01', time: '10 mins ago' },
    { action: 'PROFILE_UPDATED', target: 'CS2026-001', user: 'HOD-CS', time: '1 hour ago' },
  ];

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Institutional Management</Typography>
      
      <Grid container spacing={3}>
        {/* User Management */}
        <Grid item xs={12} lg={8}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>User Directory</Typography>
              <Button variant="soft" startIcon={<UserPlus size={18}/>}>Invite Member</Button>
            </Box>
            
            <TextField 
              fullWidth 
              placeholder="Search by name, email or roll number..."
              InputProps={{ startAdornment: <Search size={18} style={{marginRight: 10}} /> }}
              sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
            />

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Identity</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Department</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.name} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.light', color: 'primary.main', fontSize: 12 }}>{u.name[0]}</Avatar>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>{u.name}</Typography>
                        </Box>
                      </TableCell>
                      <TableCell><Chip label={u.role} size="small" variant="soft" color="primary"/></TableCell>
                      <TableCell><Typography variant="body2" color="text.secondary">{u.dept}</Typography></TableCell>
                      <TableCell><Chip label={u.status} size="small" color="success" /></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Audit Trail Snippet */}
        <Grid item xs={12} lg={4}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <Activity size={20} color="#8b5cf6" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>System Audit Trail</Typography>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {logs.map((log, i) => (
                <Box key={i} sx={{ p: 2, borderRadius: 3, borderLeft: '4px solid #8b5cf6', bgcolor: 'rgba(139, 92, 246, 0.05)' }}>
                  <Typography variant="body2" sx={{ fontWeight: 700 }}>{log.action}</Typography>
                  <Typography variant="caption" sx={{ display: 'block', mb: 0.5 }}>Target: {log.target}</Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', color: 'text.secondary' }}>
                    <Typography variant="caption">By {log.user}</Typography>
                    <Typography variant="caption">{log.time}</Typography>
                  </Box>
                </Box>
              ))}
            </Box>
            <Button fullWidth sx={{ mt: 3, borderRadius: 3 }} variant="outlined">Download Full Logs</Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdminPanel;
