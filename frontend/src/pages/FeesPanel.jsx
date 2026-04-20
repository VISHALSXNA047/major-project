import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Grid, Paper, Divider, 
  Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, CircularProgress, Card, CardContent, Skeleton, Alert
} from '@mui/material';
import { CreditCard, History, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import academicService from '../services/academicService';
import { useSnackbar } from 'notistack';
import { motion } from 'framer-motion';

const FeesPanel = () => {
  const [data, setData] = useState({ fee: null, transactions: [] });
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchFees = async () => {
      try {
        setLoading(true);
        const response = await academicService.getFeeSummary();
        if (response.success) {
          setData(response.data);
        }
      } catch (error) {
        enqueueSnackbar('Failed to load financial records', { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchFees();
  }, [enqueueSnackbar]);

  const { fee, transactions } = data;

  if (loading) {
    return (
      <Box sx={{ py: 4 }}>
        <Skeleton variant="text" width={300} height={60} sx={{ mb: 4 }} />
        <Grid container spacing={3}>
          {[1, 2, 3].map(i => (
            <Grid item xs={12} md={4} key={i}>
              <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 4 }} />
            </Grid>
          ))}
          <Grid item xs={12}>
            <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 4 }} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  return (
    <Box>
      <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Financial Ledger</Typography>
      </motion.div>

      <Grid container spacing={3}>
        {/* Status Cards */}
        {fee ? (
          <>
            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: 4, bgcolor: 'primary.main', color: 'white', boxShadow: '0 10px 30px rgba(59, 130, 246, 0.3)' }}>
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>Total Payable</Typography>
                    <CreditCard size={28} />
                  </Box>
                  <Typography variant="h3" sx={{ fontWeight: 800 }}>₹{fee.totalAmount.toLocaleString()}</Typography>
                  <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>Academic Session 2026</Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: 4, boxShadow: '0 10px 30px rgba(0,0,0,0.03)', position: 'relative', overflow: 'hidden' }}>
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="h6" color="text.secondary" sx={{ fontWeight: 600 }}>Outstanding Balance</Typography>
                    <AlertCircle size={28} color="#ef4444" />
                  </Box>
                  <Typography variant="h3" sx={{ fontWeight: 800, color: 'error.main' }}>
                    ₹{(fee.totalAmount - fee.paidAmount).toLocaleString()}
                  </Typography>
                  <Chip 
                    label={fee.status?.toUpperCase()} 
                    color={fee.status === 'PAID' ? 'success' : 'error'} 
                    variant="soft" 
                    sx={{ mt: 1.5, fontWeight: 700 }} 
                  />
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={4}>
              <Card sx={{ borderRadius: 4, border: '1px solid', borderColor: 'success.light', boxShadow: '0 10px 30px rgba(34, 197, 94, 0.1)' }}>
                <CardContent sx={{ p: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography variant="h6" color="success.main" sx={{ fontWeight: 600 }}>Contributed Amount</Typography>
                    <CheckCircle size={28} color="#22c55e" />
                  </Box>
                  <Typography variant="h3" sx={{ fontWeight: 800, color: 'success.main' }}>₹{fee.paidAmount.toLocaleString()}</Typography>
                  <Button variant="soft" color="success" sx={{ mt: 2, borderRadius: 2 }}>Reconciliation Details</Button>
                </CardContent>
              </Card>
            </Grid>
          </>
        ) : (
          <Grid item xs={12}>
            <Alert severity="info" sx={{ borderRadius: 4 }}>No fee schedule assigned to your profile yet.</Alert>
          </Grid>
        )}

        {/* Transaction History */}
        <Grid item xs={12}>
          <Paper sx={{ p: 4, borderRadius: 4, boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
              <History size={24} color="#6366f1" />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Institutional Transaction History</Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Settlement Date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Transaction ID</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Method</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Quantum</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions?.length > 0 ? (
                    transactions.map((tx) => (
                      <TableRow key={tx._id} hover>
                        <TableCell>{new Date(tx.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</TableCell>
                        <TableCell sx={{ fontFamily: 'monospace', color: 'primary.main', fontWeight: 600 }}>TXN-{tx._id.slice(-8).toUpperCase()}</TableCell>
                        <TableCell><Chip label={tx.method} size="small" variant="soft" color="primary" sx={{ fontWeight: 600 }} /></TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800, color: 'success.main', fontSize: '1rem' }}>+₹{tx.amount.toLocaleString()}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 10 }}>
                        <Typography variant="body1" color="text.secondary">No transactions found in this academic cycle.</Typography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default FeesPanel;
