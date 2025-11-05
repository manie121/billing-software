import React, { useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Box, Typography, CircularProgress, useMediaQuery, useTheme } from "@mui/material";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";

// Existing Admin pages
import Dashboard from "./pages/Admin/AdminDashboard";
import Sales from "./pages/Admin/Sales";
import Reports from "./pages/Admin/Reports";
import Invoices from "./pages/Admin/Invoices";
import Analytics from "./pages/Admin/Analytics";
import Settings from "./pages/Admin/Settings";
import Items from "./pages/Admin/Items";
import ManageItems from "./pages/Admin/ManageItems";

// New pages for login and role dashboards
import Login from "./pages/Admin/login";
import AdminDashboard from "./pages/Admin/AdminDashboard";
import UserDashboard from "./pages/User/UserDashboard";

// User pages
import UserInvoices from "./pages/User/Invoices";
import UserItems from "./pages/User/Items";

// Auth system (frontend only)
import { useAuth } from "./Context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md')); // Changed to 'md' for better mobile detection
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  // Update sidebar state when screen size changes
  React.useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  console.log("App render:", { user, loading, pathname: location.pathname });

  const hideLayout = location.pathname === "/login";

  // Toggle sidebar for mobile
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Show loading screen while authentication is being initialized
  if (loading) {
    return (
      <Box sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        bgcolor: '#f5f5f5'
      }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Loading...</Typography>
          <CircularProgress size={40} />
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: !hideLayout && !isMobile ? "240px 1fr" : "1fr",
        minHeight: "100vh",
        width: "100%",
        transition: 'grid-template-columns 0.3s ease'
      }}
    >
      {!hideLayout && (
        <Sidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          isMobile={isMobile}
        />
      )}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          overflow: 'hidden',
          width: '100%'
        }}
      >
        {!hideLayout && (
          <Topbar
            onMenuClick={toggleSidebar}
            isMobile={isMobile}
          />
        )}
        <Box
          sx={{
            p: !hideLayout ? { xs: 1, sm: 2, md: 3, lg: 4 } : 0,
            flexGrow: 1,
            overflow: 'auto',
            width: '100%'
          }}
        >
          <Routes>
            {/* Login page */}
            <Route path="/login" element={<Login />} />

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/sales"
              element={
                <ProtectedRoute role="admin">
                  <Sales />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute role="admin">
                  <Reports />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/invoices"
              element={
                <ProtectedRoute role="admin">
                  <Invoices />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute role="admin">
                  <Analytics />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute role="admin">
                  <Settings />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/items"
              element={
                <ProtectedRoute role="admin">
                  <Items />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/manage-items"
              element={
                <ProtectedRoute role="admin">
                  <ManageItems />
                </ProtectedRoute>
              }
            />

            {/* User Routes */}
            <Route
              path="/user"
              element={
                <ProtectedRoute role="user">
                  <UserDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/invoices"
              element={
                <ProtectedRoute role="user">
                  <UserInvoices />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/items"
              element={
                <ProtectedRoute role="user">
                  <UserItems />
                </ProtectedRoute>
              }
            />

            {/* Default redirect based on role */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  {user?.role === "admin" ? <Navigate to="/admin" /> : <Navigate to="/user" />}
                </ProtectedRoute>
              }
            />

            {/* Redirect all other paths to login */}
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </Box>
      </Box>
    </Box>
  );
}
