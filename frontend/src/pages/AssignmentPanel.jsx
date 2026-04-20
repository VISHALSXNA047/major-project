import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Grid, Paper, Button, 
  Chip, List, ListItem, ListItemText, ListItemIcon,
  Divider, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, Skeleton, Avatar, Badge
} from '@mui/material';
import { FileText, Calendar, Send, Plus, AlertCircle, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import assignmentService from '../services/assignmentService';
import { useSnackbar } from 'notistack';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';

const AssignmentPanel = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [open, setOpen] = useState(false);
  const [fileUrl, setFileUrl] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  
  const user = useSelector(state => state.auth.user);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await assignmentService.listAssignments();
      if (response.success) {
        setAssignments(response.data);
      }
    } catch (error) {
      enqueueSnackbar('Failed to load assignments', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = (id) => {
    setSelectedId(id);
    setOpen(true);
  };

  const handleSubmit = async () => {
    if (!fileUrl) return enqueueSnackbar('Please provide a file URL', { variant: 'warning' });
    
    setSubmitting(true);
    try {
      await assignmentService.submitAssignment(selectedId, { fileUrl });
      enqueueSnackbar('Assignment submitted successfully!', { variant: 'success' });
      setOpen(false);
      setFileUrl('');
      fetchAssignments();
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Failed to submit assignment', { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mb: 5 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 800, mb: 1 }}>Digital Library & Assignments</Typography>
          <Typography variant="body2" color="text.secondary">Manage your coursework submissions and deadlines</Typography>
        </Box>
        {(user?.role === 'FACULTY' || user?.role === 'ADMIN') && (
          <Button 
            variant="contained" 
            startIcon={<Plus size={20}/>} 
            sx={{ borderRadius: 3, px: 3, fontWeight: 700, boxShadow: '0 8px 20px rgba(59, 130, 246, 0.3)' }}
          >
            Create Task
          </Button>
        )}
      </Box>

      <Grid container spacing={3}>
        {loading ? (
          [1, 2, 3].map(i => (
            <Grid item xs={12} key={i}>
              <Skeleton variant="rounded" height={100} sx={{ borderRadius: 4 }} />
            </Grid>
          ))
        ) : assignments.length === 0 ? (
          <Grid item xs={12}>
            <Paper sx={{ textAlign: 'center', py: 10, borderRadius: 4, bgcolor: '#f8fafc', border: '2px dashed #e2e8f0' }}>
              <AlertCircle size={64} color="#bdc3c7" style={{ marginBottom: 16 }} />
              <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 700 }}>Workspace index is empty</Typography>
              <Typography variant="body2" color="text.disabled">There are no assignments posted for your current modules.</Typography>
            </Paper>
          </Grid>
        ) : (
          assignments.map((task, index) => {
            const deadlineDate = new Date(task.deadline);
            const isOverdue = new Date() > deadlineDate;
            
            return (
              <Grid item xs={12} key={task._id}>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Paper 
                    sx={{ 
                      p: 3, 
                      borderRadius: 4, 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 3,
                      transition: 'all 0.2s',
                      cursor: 'pointer',
                      border: '1px solid transparent',
                      '&:hover': {
                        borderColor: 'primary.main',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.04)',
                        transform: 'translateY(-2px)'
                      }
                    }}
                  >
                    <Box sx={{ p: 2, borderRadius: 3, bgcolor: '#eff6ff', color: 'primary.main', display: 'flex' }}>
                      <FileText size={28} />
                    </Box>
                    
                    <Box sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 0.5 }}>
                        <Typography variant="h6" sx={{ fontWeight: 800 }}>{task.title}</Typography>
                        <Chip 
                          label={isOverdue ? 'Overdue' : 'Active'} 
                          size="small" 
                          sx={{ 
                            fontWeight: 800, 
                            fontSize: '0.65rem',
                            bgcolor: isOverdue ? '#fef2f2' : '#ecfdf5',
                            color: isOverdue ? '#ef4444' : '#10b981'
                          }} 
                        />
                      </Box>
                      <Stack direction="row" spacing={3}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                          <Clock size={14} />
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>Due: {deadlineDate.toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                          <CheckCircle2 size={14} />
                          <Typography variant="caption" sx={{ fontWeight: 600 }}>Subject: {task.subjectId?.slice(-6) || 'General'}</Typography>
                        </Box>
                      </Stack>
                    </Box>

                    {user?.role === 'STUDENT' && (
                      <Button 
                        variant="soft" 
                        color="primary" 
                        endIcon={<ChevronRight size={18}/>}
                        onClick={() => handleOpen(task._id)}
                        sx={{ borderRadius: 2.5, px: 3, fontWeight: 700 }}
                      >
                        Submit
                      </Button>
                    )}
                  </Paper>
                </motion.div>
              </Grid>
            );
          })
        )}
      </Grid>

      {/* Submission Dialog */}
      <Dialog 
        open={open} 
        onClose={() => !submitting && setOpen(false)} 
        PaperProps={{ sx: { borderRadius: 4, p: 2, maxWidth: 450 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>Assessment Submission</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Upload your solution by providing a persistent link to your documentation or repository.
          </Typography>
          <TextField
            fullWidth
            autoFocus
            label="Resource / Submission URL"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="e.g. https://github.com/project-name"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpen(false)} sx={{ fontWeight: 700, color: 'text.secondary' }} disabled={submitting}>Discard</Button>
          <Button 
            variant="contained" 
            onClick={handleSubmit} 
            disabled={submitting}
            sx={{ px: 4, borderRadius: 2.5, fontWeight: 700, boxShadow: '0 8px 20px rgba(59, 130, 246, 0.3)' }}
          >
            {submitting ? <CircularProgress size={24} color="inherit" /> : 'Final Submission'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AssignmentPanel;
