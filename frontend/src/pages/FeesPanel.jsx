import React, { useEffect, useState } from 'react';
import { 
  Box, Typography, Grid, Paper, Divider, 
  Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Chip, CircularProgress, Card, CardContent
} from '@mui/material';
import { CreditCard, History, CheckCircle, AlertCircle } from 'lucide-react';
import academicService from '../services/academicService';
import { useSnackbar } from 'notistack';

const FeesPanel = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    const fetchFees = async () => {
      try {
        const response = await academicService.getFeeSummary();
        setData(response.data); // { fee: {}, transactions: [] }
      } catch (error) {
        enqueueSnackbar('Failed to load financial records', { variant: 'error' });
      } finally {
        setLoading(false);
      }
    };
    fetchFees();
  }, [enqueueSnackbar]);

  if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}><CircularProgress /></Box>;
  if (!data) return <Typography>No financial records found.</Typography>;

  const { fee, transactions } = data;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 4, fontWeight: 800 }}>Financial Ledger</Typography>

      <Grid container spacing={3}>
        {/* Status Cards */}
        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 4, bgcolor: 'primary.main', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6">Total Payable</Typography>
                <CreditCard size={24} />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800 }}>${fee.totalAmount || 0}</Typography>
              <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>Academic Year 2026</Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 4, border: '2px dashed', borderColor: 'divider' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" color="text.secondary">Remaining Balance</Typography>
                <AlertCircle size={24} color="#ef4444" />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800 }}>${(fee.totalAmount - fee.paidAmount) || 0}</Typography>
              <Chip label={fee.status?.toUpperCase()} color="error" variant="soft" sx={{ mt: 1 }} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ borderRadius: 4, border: '1px solid', borderColor: 'success.main' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="h6" color="success.main">Paid to Date</Typography>
                <CheckCircle size={24} color="#22c55e" />
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 800 }}>${fee.paidAmount || 0}</Typography>
              <Button variant="outlined" color="success" size="small" sx={{ mt: 1, borderRadius: 2 }}>View Receipts</Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Transaction History */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3, borderRadius: 4 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
              <History size={20} />
              <Typography variant="h6" sx={{ fontWeight: 700 }}>Transaction History</Typography>
            </Box>
            <TableContainer>
              <Table>
                <TableHead sx={{ bgcolor: 'background.default' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 700 }}>Date</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Reference</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>Method</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>Amount</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.map((tx) => (
                    <TableRow key={tx._id} hover>
                      <TableCell>{new Date(tx.date).toLocaleDateString()}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace' }}>TXN-{tx._id.slice(-6).toUpperCase()}</TableCell>
                      <TableCell><Chip label={tx.method} size="small" variant="outlined" /></TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: 'success.main' }}>+${tx.amount}</TableCell>
                    </TableRow>
                  ))}
                  {transactions.length === 0 && (
                    <TableRow><TableCell colSpan={4} align="center" sx={{ py: 4 }}>No recent transactions</TableCell></TableRow>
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
