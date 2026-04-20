import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Grid, Paper, Button, 
  Chip, List, ListItem, ListItemText, ListItemIcon,
  Divider, TextField, Dialog, DialogTitle, DialogContent, DialogActions,
  CircularProgress, Skeleton, Alert, IconButton
} from '@mui/material';
import { FileText, Calendar, Send, Plus, AlertCircle, ExternalLink, Trash2 } from 'lucide-react';
import engagementService from '../services/engagementService';
import { useSnackbar } from 'notistack';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';

const AssignmentPanel = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [fileUrl, setFileUrl] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  
  const user = useSelector(state => state.auth.user);
  const { enqueueSnackbar } = useSnackbar();

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await engagementService.getAssignments('');
      if (response.success) {
        setAssignments(response.data);
      }
    } catch (error) {
      enqueueSnackbar('Failed to load assignments', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [enqueueSnackbar]);

  const handleOpen = (id) => {
    setSelectedId(id);
    setOpen(true);
  };

  const handleSubmit = async () => {
    if (!fileUrl) return enqueueSnackbar('Please provide a file URL', { variant: 'warning' });
    
    setSubmitting(true);
    try {
      await engagementService.submitAssignment(selectedId, { fileUrl });
      enqueueSnackbar('Work submitted successfully!', { variant: 'success' });
      setOpen(false);
      setFileUrl('');
      fetchAssignments();
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || 'Failed to submit work', { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Coursework & Assignments</Typography>
        </motion.div>
        {user?.role === 'FACULTY' && (
          <Button variant="contained" startIcon={<Plus size={20}/>} sx={{ borderRadius: 3, fontWeight: 700 }}>
            New Assignment
          </Button>
        )}
      </Box>

      <Grid container spacing={3}>
        {loading ? (
          [1, 2, 3].map(i => (
            <Grid item xs={12} key={i}>
              <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 4 }} />
            </Grid>
          ))
        ) : (
          <AnimatePresence>
            {assignments.map((task) => {
              const isOverdue = new Date() > new Date(task.deadline);
              const isSubmitted = task.submissions?.some(s => s.studentId === user?._id);
              
              return (
                <Grid item xs={12} key={task._id} component={motion.div} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Paper sx={{ 
                    p: 3, 
                    borderRadius: 4, 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 3,
                    boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                    transition: 'transform 0.2s ease',
                    '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 8px 30px rgba(0,0,0,0.05)' }
                  }}>
                    <Box sx={{ p: 2, borderRadius: 3, bgcolor: 'primary.light', color: 'primary.main' }}>
                      <FileText size={24} />
                    </Box>
                    
                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>{task.title}</Typography>
                      <Box sx={{ display: 'flex', gap: 2, mt: 0.5, flexWrap: 'wrap' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                          <Calendar size={14} />
                          <Typography variant="caption">Due: {new Date(task.deadline).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}</Typography>
                        </Box>
                        <Chip 
                          label={isSubmitted ? 'Completed' : (isOverdue ? 'Overdue' : 'Action Required')} 
                          size="small" 
                          color={isSubmitted ? 'success' : (isOverdue ? 'error' : 'primary')} 
                          variant="soft" 
                          sx={{ fontWeight: 700 }}
                        />
                      </Box>
                    </Box>

                    {user?.role === 'STUDENT' && !isSubmitted && (
                      <Button 
                        variant="soft" 
                        color="primary" 
                        disabled={isOverdue}
                        startIcon={<Send size={18}/>}
                        onClick={() => handleOpen(task._id)}
                        sx={{ borderRadius: 2.5, fontWeight: 700 }}
                      >
                        {isOverdue ? 'Locked' : 'Submit'}
                      </Button>
                    )}

                    {isSubmitted && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'success.main' }}>
                        <Typography variant="caption" sx={{ fontWeight: 700 }}>Submitted</Typography>
                        <IconButton size="small" color="inherit" sx={{ bgcolor: 'rgba(34, 197, 94, 0.1)' }}>
                          <ExternalLink size={16} />
                        </IconButton>
                      </Box>
                    )}
                  </Paper>
                </Grid>
              );
            })}
          </AnimatePresence>
        )}

        {!loading && assignments.length === 0 && (
          <Grid item xs={12}>
            <Box sx={{ textAlign: 'center', py: 12, borderRadius: 6, bgcolor: 'rgba(0,0,0,0.01)', border: '2px dashed', borderColor: 'divider' }}>
              <AlertCircle size={48} style={{ marginBottom: 16, color: '#94a3b8' }} />
              <Typography variant="h6" color="text.secondary">No coursework assigned currently.</Typography>
            </Box>
          </Grid>
        )}
      </Grid>

      {/* Submission Dialog */}
      <Dialog 
        open={open} 
        onClose={() => !submitting && setOpen(false)} 
        PaperProps={{ sx: { borderRadius: 5, minWidth: { xs: '100%', sm: 450 }, p: 1 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, pb: 1 }}>Submit Your Work</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
            Upload your completed assignment to the cloud (GitHub, Google Drive, etc.) and paste the public link below.
          </Typography>
          <TextField
            fullWidth
            label="Submission URL"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            disabled={submitting}
            placeholder="https://cloud-storage.com/your-file"
            InputProps={{ startAdornment: <ExternalLink size={18} style={{ marginRight: 12, color: '#64748b' }} /> }}
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setOpen(false)} disabled={submitting} color="inherit" sx={{ fontWeight: 700 }}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleSubmit} 
            disabled={submitting}
            startIcon={submitting && <CircularProgress size={18} color="inherit" />}
            sx={{ borderRadius: 3, px: 4, fontWeight: 700 }}
          >
            {submitting ? 'Processing' : 'Confirm Submission'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AssignmentPanel;
