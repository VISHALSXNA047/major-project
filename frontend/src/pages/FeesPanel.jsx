import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Grid, Paper, Divider, 
  Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, CircularProgress, Card, CardContent, Skeleton, Stack
} from '@mui/material';
import { CreditCard, History, CheckCircle, AlertCircle, TrendingDown, DollarSign } from 'lucide-react';
import feeService from '../services/feeService';
import { useSnackbar } from 'notistack';

const FeesPanel = () => {
  const [data, setData] = useState({ fee: null, transactions: [] });
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchFees = async () => {
      try {
        setLoading(true);
        const response = await feeService.getMySummary();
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

  if (loading) {
    return (
      <Box>
        <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Financial Ledger</Typography>
        <Grid container spacing={3}>
          {[1, 2, 3].map(i => (
            <Grid item xs={12} md={4} key={i}>
              <Skeleton variant="rounded" height={160} sx={{ borderRadius: 4 }} />
            </Grid>
          ))}
          <Grid item xs={12}>
            <Skeleton variant="rounded" height={400} sx={{ borderRadius: 4 }} />
          </Grid>
        </Grid>
      </Box>
    );
  }

  const fee = data?.fee || { totalAmount: 0, paidAmount: 0, status: 'UNPAID' };
  const transactions = data?.transactions || [];
  const balance = fee.totalAmount - fee.paidAmount;

  const StatusCard = ({ title, value, icon, color, subtitle, action }) => (
    <Card sx={{ 
      borderRadius: 4, 
      height: '100%',
      position: 'relative',
      overflow: 'hidden',
      boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
      border: '1px solid',
      borderColor: 'divider'
    }}>
      <Box sx={{ 
        position: 'absolute', 
        top: -10, 
        right: -10, 
        width: 80, 
        height: 80, 
        bgcolor: `${color}.main`, 
        opacity: 0.05, 
        borderRadius: '50%' 
      }} />
      <CardContent sx={{ p: 3 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>{title}</Typography>
          <Box sx={{ color: `${color}.main`, bgcolor: `${color}15`, p: 1, borderRadius: 2, display: 'flex' }}>
            {icon}
          </Box>
        </Stack>
        <Typography variant="h3" sx={{ fontWeight: 800, mb: 1 }}>₹{value.toLocaleString()}</Typography>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="caption" color="text.secondary">{subtitle}</Typography>
          {action}
        </Stack>
      </CardContent>
    </Card>
  );

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Financial Ledger</Typography>

      <Grid container spacing={3}>
        {/* Status Cards */}
        <Grid item xs={12} md={4}>
          <StatusCard 
            title="Total Tuition" 
            value={fee.totalAmount} 
            icon={<DollarSign size={20}/>} 
            color="primary"
            subtitle="Academic Session 2026-27"
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <StatusCard 
            title="Remaining Balance" 
            value={balance} 
            icon={<TrendingDown size={20}/>} 
            color="error"
            subtitle="Next Due: 15 Oct"
            action={<Chip label={fee.status} size="small" color={fee.status === 'PAID' ? 'success' : 'error'} variant="soft" sx={{ fontWeight: 800, fontSize: '0.65rem' }} />}
          />
        </Grid>

        <Grid item xs={12} md={4}>
          <StatusCard 
            title="Paid Amount" 
            value={fee.paidAmount} 
            icon={<CheckCircle size={20}/>} 
            color="success"
            subtitle="Verified Transactions"
            action={<Button size="small" variant="soft" sx={{ fontSize: '0.65rem', fontWeight: 700 }}>Receipts</Button>}
          />
        </Grid>

        {/* Transaction History */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 4, boxShadow: '0 10px 40px rgba(0,0,0,0.04)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 4 }}>
              <Box sx={{ p: 1, borderRadius: 2, bgcolor: '#f1f5f9', color: '#64748b' }}>
                <History size={20} />
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Transaction History</Typography>
            </Box>
            
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f8fafc' }}>
                    <TableCell sx={{ fontWeight: 700, py: 2 }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 700, py: 2 }}>Reference</TableCell>
                    <TableCell sx={{ fontWeight: 700, py: 2 }}>Payment Method</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, py: 2 }}>Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} align="center" sx={{ py: 10 }}>
                        <Typography variant="body2" color="text.secondary">No payment history available.</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    transactions.map((tx) => (
                      <TableRow key={tx._id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                        <TableCell sx={{ color: 'text.secondary', fontWeight: 500 }}>
                          {new Date(tx.date || tx.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" sx={{ fontFamily: 'Monospace', fontWeight: 700, bgcolor: '#f1f5f9', px: 1, py: 0.5, borderRadius: 1 }}>
                            TXN-{tx._id.slice(-6).toUpperCase()}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip label={tx.method} size="small" variant="outlined" sx={{ fontWeight: 600, fontSize: '0.7rem' }} />
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 800, color: 'success.main' }}>
                          +₹{tx.amount.toLocaleString()}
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
    </Box>
  );
};

export default FeesPanel;
