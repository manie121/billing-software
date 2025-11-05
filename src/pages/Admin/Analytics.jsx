import React from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Divider,
  Avatar,
} from "@mui/material";
import {
  TrendingUp,
  ShoppingCart,
  AccountBalanceWallet,
  People,
} from "@mui/icons-material";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Dummy data for charts
const salesData = [
  { month: "Jan", sales: 4000, profit: 2400 },
  { month: "Feb", sales: 3000, profit: 1398 },
  { month: "Mar", sales: 5000, profit: 2800 },
  { month: "Apr", sales: 4780, profit: 2000 },
  { month: "May", sales: 5890, profit: 3000 },
  { month: "Jun", sales: 6390, profit: 3500 },
];

// Dummy data for top selling items
const topItems = [
  {
    name: "Veg Burger",
    img: "https://images.unsplash.com/photo-1606756790138-254d1e5f90d5?w=200",
    sold: 120,
    revenue: "₹12,000",
  },
  {
    name: "Margherita Pizza",
    img: "https://images.unsplash.com/photo-1601924638867-3ec2d3d41f50?w=200",
    sold: 95,
    revenue: "₹19,000",
  },
  {
    name: "Cold Coffee",
    img: "https://images.unsplash.com/photo-1580910051073-7deaa7a3a5c8?w=200",
    sold: 150,
    revenue: "₹7,500",
  },
  {
    name: "French Fries",
    img: "https://images.unsplash.com/photo-1550450003-3d4d3b4f2b4d?w=200",
    sold: 180,
    revenue: "₹9,000",
  },
];

const Analytics = () => {
  return (
    <Box p={3} sx={{ bgcolor: "#fafafa", minHeight: "100vh" }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ color: "#6a1b9a" }}>
        📊 Analytics Dashboard
      </Typography>
      <Typography variant="subtitle1" gutterBottom sx={{ color: "#424242" }}>
        Real-time insights of sales, invoices, and store performance
      </Typography>

      {/* KPI Cards */}
      <Grid container spacing={3} mt={2}>
        {[
          {
            title: "Total Sales",
            value: "₹1,25,000",
            icon: <TrendingUp fontSize="large" sx={{ color: "#00897b" }} />,
            color: "linear-gradient(135deg, #a7ffeb, #64ffda)",
          },
          {
            title: "Invoices Generated",
            value: "450",
            icon: <ShoppingCart fontSize="large" sx={{ color: "#8e24aa" }} />,
            color: "linear-gradient(135deg, #f3e5f5, #ce93d8)",
          },
          {
            title: "Revenue",
            value: "₹95,000",
            icon: <AccountBalanceWallet fontSize="large" sx={{ color: "#ff6f00" }} />,
            color: "linear-gradient(135deg, #fff3e0, #ffcc80)",
          },
          {
            title: "Customers",
            value: "320",
            icon: <People fontSize="large" sx={{ color: "#1565c0" }} />,
            color: "linear-gradient(135deg, #e3f2fd, #90caf9)",
          },
        ].map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                background: card.color,
                borderRadius: 3,
                boxShadow: 4,
                transition: "0.3s",
                "&:hover": { transform: "scale(1.05)" },
              }}
            >
              <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                  {card.icon}
                  <Box>
                    <Typography variant="h6" sx={{ color: "#212121" }}>
                      {card.title}
                    </Typography>
                    <Typography variant="h5" fontWeight="bold" sx={{ color: "#000" }}>
                      {card.value}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Divider sx={{ my: 4 }} />

      {/* Charts */}
      <Grid container spacing={4}>
        <Grid item xs={12} md={6}>
          <Card sx={{ p: 2, borderRadius: 3, boxShadow: 4, bgcolor: "#fff" }}>
            <Typography variant="h6" gutterBottom sx={{ color: "#6a1b9a" }}>
              Monthly Sales & Profit
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="sales" stroke="#0288d1" strokeWidth={2} />
                <Line type="monotone" dataKey="profit" stroke="#8e24aa" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card sx={{ p: 2, borderRadius: 3, boxShadow: 4, bgcolor: "#fff" }}>
            <Typography variant="h6" gutterBottom sx={{ color: "#00897b" }}>
              Revenue Breakdown
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ddd" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="sales" fill="#ff7043" radius={[5, 5, 0, 0]} />
                <Bar dataKey="profit" fill="#66bb6a" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Grid>
      </Grid>

      <Divider sx={{ my: 4 }} />

      {/* Top Selling Items */}
      <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ color: "#6a1b9a" }}>
        🍔 Top Selling Items
      </Typography>
      <Grid container spacing={3}>
        {topItems.map((item, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: 4,
                textAlign: "center",
                p: 2,
                transition: "0.3s",
                background: "linear-gradient(135deg, #f9fbe7, #e6ee9c)",
                "&:hover": { transform: "scale(1.05)" },
              }}
            >
              <Avatar
                src={item.img}
                alt={item.name}
                sx={{
                  width: 100,
                  height: 100,
                  borderRadius: 2,
                  mx: "auto",
                  mb: 2,
                  boxShadow: 3,
                }}
              />
              <Typography variant="h6" sx={{ color: "#424242" }}>
                {item.name}
              </Typography>
              <Typography color="text.secondary">Sold: {item.sold}</Typography>
              <Typography fontWeight="bold" sx={{ color: "#2e7d32" }}>
                {item.revenue}
              </Typography>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Analytics;
