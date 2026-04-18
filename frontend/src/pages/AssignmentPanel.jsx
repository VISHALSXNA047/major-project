import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Grid, Paper, Button, 
  Chip, List, ListItem, ListItemText, ListItemIcon,
  Divider, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress
} from '@mui/material';
import { FileText, Calendar, Send, Plus, AlertCircle } from 'lucide-react';
import engagementService from '../services/engagementService';
import { useSnackbar } from 'notistack';
import { useSelector } from 'react-redux';

const AssignmentPanel = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [fileUrl, setFileUrl] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  
  const user = useSelector(state => state.auth.user);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await engagementService.getAssignments(''); // empty subject for list all
        setAssignments(response.data);
      } catch (error) {
        enqueueSnackbar('Failed to load assignments', { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchAssignments();
  }, [enqueueSnackbar]);

  const handleOpen = (id) => {
    setSelectedId(id);
    setOpen(true);
  };

  const handleSubmit = async () => {
    if (!fileUrl) return enqueueSnackbar('Please provide a file URL', { variant: 'warning' });
    
    try {
      await engagementService.submitAssignment(selectedId, { fileUrl });
      enqueueSnackbar('Assignment submitted successfully!', { variant: 'success' });
      setOpen(false);
      setFileUrl('');
    } catch (error) {
      enqueueSnackbar('Failed to submit assignment', { variant: 'error' });
    }
  };

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>Assignments</Typography>
        {user?.role === 'FACULTY' && (
          <Button variant="contained" startIcon={<Plus size={20}/>} sx={{ borderRadius: 3 }}>
            Create New
          </Button>
        )}
      </Box>

      <Grid container spacing={3}>
        {assignments.map((task) => {
          const isOverdue = new Date() > new Date(task.deadline);
          return (
            <Grid item xs={12} key={task._id}>
              <Paper sx={{ p: 3, borderRadius: 4, display: 'flex', alignItems: 'center', gap: 3 }}>
                <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'primary.light', color: 'primary.main' }}>
                  <FileText size={24} />
                </Box>
                
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>{task.title}</Typography>
                  <Box sx={{ display: 'flex', gap: 2, mt: 0.5 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                      <Calendar size={14} />
                      <Typography variant="caption">Deadline: {new Date(task.deadline).toLocaleDateString()}</Typography>
                    </Box>
                    <Chip 
                      label={isOverdue ? 'Overdue' : 'Active'} 
                      size="small" 
                      color={isOverdue ? 'error' : 'success'} 
                      variant="soft" 
                    />
                  </Box>
                </Box>

                {user?.role === 'STUDENT' && (
                  <Button 
                    variant="soft" 
                    color="primary" 
                    startIcon={<Send size={18}/>}
                    onClick={() => handleOpen(task._id)}
                    sx={{ borderRadius: 2 }}
                  >
                    Submit
                  </Button>
                )}
              </Paper>
            </Grid>
          );
        })}

        {assignments.length === 0 && (
          <Grid item xs={12}>
            <Box sx={{ textAlign: 'center', py: 10, color: 'text.disabled' }}>
              <AlertCircle size={48} style={{ marginBottom: 16 }} />
              <Typography variant="h6">No assignments found</Typography>
            </Box>
          </Grid>
        )}
      </Grid>

      {/* Submission Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { borderRadius: 4, minWidth: 400 } }}>
        <DialogTitle sx={{ fontWeight: 700 }}>Assignment Submission</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Please provide the link to your project (e.g., GitHub, Drive).
          </Typography>
          <TextField
            fullWidth
            label="File / Project URL"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="https://github.com/your-repo"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setOpen(false)} color="inherit">Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: 2 }}>Submit Work</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AssignmentPanel;
