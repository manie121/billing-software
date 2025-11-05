import React, { useState } from 'react'
import {
  Box,
  Typography,
  Grid,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Chip,
  TextField,
  Stack,
  MenuItem,
  Select
} from '@mui/material'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts'

// 🧁 Sample Invoice Data
const invoicesData = [
  { id: 'INV101', customer: 'Ramesh Kumar', date: '2025-10-01', total: 950, status: 'Paid', category: 'Ladoo' },
  { id: 'INV102', customer: 'Priya Sharma', date: '2025-10-02', total: 700, status: 'Pending', category: 'Barfi' },
  { id: 'INV103', customer: 'Amit Patel', date: '2025-10-03', total: 1200, status: 'Paid', category: 'Rasgulla' },
  { id: 'INV104', customer: 'Sneha Verma', date: '2025-10-04', total: 450, status: 'Overdue', category: 'Jalebi' },
  { id: 'INV105', customer: 'Karan Singh', date: '2025-10-05', total: 850, status: 'Paid', category: 'Barfi' },
]

const statusColors = {
  Paid: 'success',
  Pending: 'warning',
  Overdue: 'error'
}

const pieColors = ['#F06292', '#FFD54F', '#E57373'] // Pink, Yellow, Red

// 📊 Chart Data
const salesData = [
  { day: 'Mon', sales: 1000 },
  { day: 'Tue', sales: 1400 },
  { day: 'Wed', sales: 1800 },
  { day: 'Thu', sales: 900 },
  { day: 'Fri', sales: 1500 },
  { day: 'Sat', sales: 2200 },
  { day: 'Sun', sales: 2600 },
]

const categoryData = [
  { category: 'Ladoo', orders: 2 },
  { category: 'Barfi', orders: 2 },
  { category: 'Rasgulla', orders: 1 },
  { category: 'Jalebi', orders: 1 },
]

export default function SweetReports() {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')

  const filteredInvoices = invoicesData.filter(inv => 
    (inv.customer.toLowerCase().includes(search.toLowerCase()) ||
    inv.id.toLowerCase().includes(search.toLowerCase())) &&
    (filterStatus === 'All' || inv.status === filterStatus)
  )

  const totalRevenue = invoicesData.reduce((sum, inv) => sum + inv.total, 0)
  const totalOrders = invoicesData.length
  const totalCustomers = [...new Set(invoicesData.map(inv => inv.customer))].length
  const pendingAmount = invoicesData.filter(inv => inv.status === 'Pending' || inv.status === 'Overdue')
                                   .reduce((sum, inv) => sum + inv.total, 0)

  const pieData = [
    { name: 'Paid', value: invoicesData.filter(i => i.status === 'Paid').length },
    { name: 'Pending', value: invoicesData.filter(i => i.status === 'Pending').length },
    { name: 'Overdue', value: invoicesData.filter(i => i.status === 'Overdue').length },
  ]

  return (
    <Box sx={{ p: 4, bgcolor: '#FFF3E0', minHeight: '100vh' }}>
      <Typography
        variant="h4"
        gutterBottom
        sx={{
          mb: 3,
          fontWeight: 'bold',
          color: '#AD1457',
          textShadow: '1px 1px 2px rgba(173, 20, 87, 0.2)',
        }}
      >
        🍥 Sweet Shop Insights Dashboard
      </Typography>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={3}>
          <Paper
            sx={{
              p: 2,
              borderRadius: 3,
              color: '#fff',
              background: 'linear-gradient(135deg, #F06292, #F8BBD0)',
            }}
          >
            <Typography>Total Revenue</Typography>
            <Typography variant="h5" sx={{ mt: 1 }}>₹ {totalRevenue}</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper
            sx={{
              p: 2,
              borderRadius: 3,
              color: '#fff',
              background: 'linear-gradient(135deg, #FFD54F, #FFF176)',
            }}
          >
            <Typography>Total Orders</Typography>
            <Typography variant="h5" sx={{ mt: 1 }}>{totalOrders}</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper
            sx={{
              p: 2,
              borderRadius: 3,
              color: '#fff',
              background: 'linear-gradient(135deg, #81C784, #A5D6A7)',
            }}
          >
            <Typography>Total Customers</Typography>
            <Typography variant="h5" sx={{ mt: 1 }}>{totalCustomers}</Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={3}>
          <Paper
            sx={{
              p: 2,
              borderRadius: 3,
              color: '#fff',
              background: 'linear-gradient(135deg, #FF8A65, #FFCCBC)',
            }}
          >
            <Typography>Pending Payments</Typography>
            <Typography variant="h5" sx={{ mt: 1 }}>₹ {pendingAmount}</Typography>
          </Paper>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, color: '#AD1457' }}>
              Weekly Sweet Sales
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#F06292"
                  strokeWidth={3}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, color: '#F57F17' }}>
              Orders by Sweet Type
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="orders" fill="#FFD54F" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, color: '#E91E63' }}>
              Invoice Status
            </Typography>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={80} label>
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Filters */}
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
        <TextField
          placeholder="Search by Invoice ID or Customer"
          variant="outlined"
          fullWidth
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <Select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          sx={{ width: 200 }}
        >
          <MenuItem value="All">All Status</MenuItem>
          <MenuItem value="Paid">Paid</MenuItem>
          <MenuItem value="Pending">Pending</MenuItem>
          <MenuItem value="Overdue">Overdue</MenuItem>
        </Select>
      </Stack>

      {/* Invoice Table */}
      <Paper sx={{ p: 2, borderRadius: 3, overflowX: 'auto' }}>
        <Table>
          <TableHead sx={{ bgcolor: '#F8BBD0' }}>
            <TableRow>
              {['Invoice ID', 'Customer', 'Date', 'Sweet Type', 'Total (₹)', 'Status'].map((head, i) => (
                <TableCell key={i} sx={{ color: '#880E4F', fontWeight: 700 }}>
                  {head}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredInvoices.map(inv => (
              <TableRow key={inv.id} hover>
                <TableCell>{inv.id}</TableCell>
                <TableCell>{inv.customer}</TableCell>
                <TableCell>{inv.date}</TableCell>
                <TableCell>{inv.category}</TableCell>
                <TableCell>{inv.total}</TableCell>
                <TableCell>
                  <Chip label={inv.status} color={statusColors[inv.status]} variant="outlined" />
                </TableCell>
              </TableRow>
            ))}
            {filteredInvoices.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} align="center">No invoices found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  )
}
