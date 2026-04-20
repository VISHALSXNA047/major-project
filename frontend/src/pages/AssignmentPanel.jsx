import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Paper, Grid, Button, 
  Chip, CircularProgress, Skeleton, Alert,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  IconButton, List, ListItem, ListItemText, ListItemIcon
} from '@mui/material';
import { FileText, Send, Calendar, AlertCircle, CheckCircle, ExternalLink, RefreshCw } from 'lucide-react';
import assignmentService from '../services/assignmentService';
import { useSnackbar } from 'notistack';
import { motion, AnimatePresence } from 'framer-motion';

const AssignmentPanel = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [fileUrl, setFileUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { enqueueSnackbar } = useSnackbar();

  const fetchAssignments = async () => {
    try {
      setLoading(true);
      const response = await assignmentService.getStudentDashboard();
      if (response.success) {
        setAssignments(response.data);
      }
    } catch (error) {
      enqueueSnackbar('Failed to load tasks', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, [enqueueSnackbar]);

  const handleSubmitWork = async () => {
    if (!fileUrl) return enqueueSnackbar('Please provide a valid file link', { variant: 'warning' });
    
    setSubmitting(true);
    try {
      await assignmentService.submitAssignment(selectedTask._id, { fileUrl });
      enqueueSnackbar('Work submitted successfully', { variant: 'success' });
      setIsSubmitOpen(false);
      setFileUrl('');
      fetchAssignments();
    } catch (error) {
      enqueueSnackbar('Submission failed', { variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'SUBMITTED': return 'success';
      case 'SUBMITTED_LATE': return 'warning';
      case 'OVERDUE': return 'error';
      default: return 'primary';
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Typography variant="h4" sx={{ fontWeight: 800 }}>Coursework Center</Typography>
          <Typography variant="body2" color="text.secondary">Institutional assignments and submission tracking</Typography>
        </motion.div>
        
        <IconButton onClick={fetchAssignments} disabled={loading} color="primary" sx={{ bgcolor: 'primary.soft' }}>
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </IconButton>
      </Box>

      <Grid container spacing={3}>
        {loading ? (
          [1, 2, 3].map(i => (
            <Grid item xs={12} md={6} key={i}>
              <Skeleton variant="rectangular" height={180} sx={{ borderRadius: 5 }} />
            </Grid>
          ))
        ) : assignments.length === 0 ? (
          <Grid item xs={12}>
            <Alert severity="info" variant="outlined" sx={{ borderRadius: 4 }}>No assignments published for your courses yet.</Alert>
          </Grid>
        ) : (
          assignments.map((task) => (
            <Grid item xs={12} md={6} key={task._id}>
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <Paper 
                  sx={{ 
                    p: 3, 
                    borderRadius: 5, 
                    boxShadow: '0 10px 30px rgba(0,0,0,0.02)',
                    border: '1px solid',
                    borderColor: 'divider',
                    transition: 'all 0.3s ease',
                    '&:hover': { boxShadow: '0 15px 40px rgba(0,0,0,0.05)', borderColor: 'primary.light' }
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Chip 
                      label={task.status.replace('_', ' ')} 
                      color={getStatusColor(task.status)} 
                      size="small" 
                      sx={{ fontWeight: 800, fontSize: 10 }}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: 'text.secondary' }}>
                      <Calendar size={14} />
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                        Due: {new Date(task.deadline).toLocaleDateString()}
                      </Typography>
                    </Box>
                  </Box>

                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>{task.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Academic Unit: <span style={{ fontWeight: 600 }}>{task.subjectId?.name || 'General Course'}</span>
                  </Typography>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {task.status.startsWith('SUBMITTED') ? (
                      <Button 
                        startIcon={<ExternalLink size={16}/>} 
                        size="small" 
                        href={task.fileUrl} 
                        target="_blank"
                        sx={{ fontWeight: 700 }}
                      >
                        View Submission
                      </Button>
                    ) : (
                      <Button 
                        variant="contained" 
                        startIcon={<Send size={16}/>} 
                        size="small"
                        disabled={task.status === 'OVERDUE'}
                        onClick={() => {setSelectedTask(task); setIsSubmitOpen(true);}}
                        sx={{ borderRadius: 2, fontWeight: 700 }}
                      >
                        Submit Now
                      </Button>
                    )}
                    {task.status === 'OVERDUE' && (
                      <Typography variant="caption" color="error.main" sx={{ display: 'flex', alignItems: 'center', gap: 0.5, fontWeight: 700 }}>
                        <AlertCircle size={14} /> Missed Deadline
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </motion.div>
            </Grid>
          ))
        )}
      </Grid>

      {/* Submission Dialog */}
      <Dialog open={isSubmitOpen} onClose={() => setIsSubmitOpen(false)} PaperProps={{ sx: { borderRadius: 5, width: 450 } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>Submit Academic Work</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Task: <b>{selectedTask?.title}</b>
          </Typography>
          <TextField 
            fullWidth 
            label="Cloud Document Link (e.g., GDrive, GitHub)" 
            placeholder="https://..."
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            variant="outlined"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
          />
          <Alert severity="warning" sx={{ mt: 3, borderRadius: 3, '& .MuiAlert-message': { fontSize: 12 } }}>
            Ensure the document has 'Viewer' access enabled for institutional evaluation.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button onClick={() => setIsSubmitOpen(false)} color="inherit">Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleSubmitWork} 
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <Send size={16}/>}
            sx={{ borderRadius: 2, fontWeight: 700 }}
          >
            Submit Task
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AssignmentPanel;
