import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Grid,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  CircularProgress
} from "@mui/material";
import { Receipt, Payment, History } from "@mui/icons-material";
import { useAuth } from "../../Context/AuthContext";
import { invoiceService } from "../../services/invoiceService";
import { analyticsService } from "../../services/analyticsService";

export default function UserDashboard() {
  const { logout, user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [userStats, setUserStats] = useState({
    totalInvoices: 0,
    totalAmount: 0,
    pendingAmount: 0,
    recentInvoices: []
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);

      // Fetch user-specific data
      const [invoices, overview] = await Promise.all([
        invoiceService.getInvoices({ limit: 5, sort: '-createdAt' }),
        analyticsService.getDashboardOverview()
      ]);

      setUserStats({
        totalInvoices: (overview && typeof overview.totalInvoices === 'number') ? overview.totalInvoices : 0,
        totalAmount: (overview && typeof overview.totalRevenue === 'number') ? overview.totalRevenue : 0,
        pendingAmount: (overview && typeof overview.pendingAmount === 'number') ? overview.pendingAmount : 0,
        // invoiceService.getInvoices may return different shapes; normalize
        recentInvoices: (invoices && (invoices.data?.docs || invoices.docs || invoices.invoices)) || []
      });
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'paid': return 'success';
      case 'pending': return 'warning';
      case 'overdue': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, bgcolor: "#f7f9fc", minHeight: "100vh" }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        Welcome, {user?.username || 'User'}!
      </Typography>

      {/* User Stats */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {[
          {
            title: "Total Invoices",
            value: String(userStats.totalInvoices ?? 0),
            color: "#42a5f5",
            icon: <Receipt />
          },
          {
            title: "Total Amount",
            value: formatCurrency(userStats.totalAmount),
            color: "#66bb6a",
            icon: <Payment />
          },
          {
            title: "Pending Amount",
            value: formatCurrency(userStats.pendingAmount),
            color: "#ffa726",
            icon: <History />
          },
        ].map((stat) => (
          <Grid item xs={12} sm={6} md={4} key={stat.title}>
            <Paper
              sx={{
                p: 3,
                borderRadius: 3,
                bgcolor: stat.color,
                color: "#fff",
                textAlign: "center",
                boxShadow: "0 6px 20px rgba(0,0,0,0.15)",
                "&:hover": { transform: "scale(1.05)", transition: "0.3s" },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 1 }}>
                {stat.icon}
                <Typography variant="subtitle1" sx={{ ml: 1 }}>{stat.title}</Typography>
              </Box>
              <Typography variant="h5" fontWeight="bold">
                {stat.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* Recent Invoices */}
      <Paper sx={{ p: 3, borderRadius: 3, mb: 3 }}>
        <Typography variant="h6" fontWeight="700" sx={{ mb: 2 }}>
          Your Recent Invoices
        </Typography>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Invoice #</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {userStats.recentInvoices.length > 0 ? (
              userStats.recentInvoices.map((invoice, i) => (
                <TableRow key={i}>
                  <TableCell>{invoice.invoiceNumber || `INV-${invoice._id?.slice(-4)}`}</TableCell>
                  <TableCell>{invoice.customer?.name || 'Unknown Customer'}</TableCell>
                  <TableCell>{formatCurrency(invoice.totalAmount || 0)}</TableCell>
                  <TableCell>
                    <Chip
                      label={invoice.status || 'Pending'}
                      color={getStatusColor(invoice.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : '-'}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} sx={{ textAlign: 'center', color: 'text.secondary' }}>
                  No invoices found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      <Button variant="outlined" onClick={logout} sx={{ mt: 2 }}>
        Logout
      </Button>
    </Box>
  );
}
