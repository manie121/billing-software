import React from 'react'
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Avatar,
  Drawer,
  useMediaQuery,
  useTheme
} from '@mui/material'
import DashboardIcon from '@mui/icons-material/Dashboard'
import SellIcon from '@mui/icons-material/Sell'
import ArticleIcon from '@mui/icons-material/Article'
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong'
import AnalyticsIcon from '@mui/icons-material/Analytics'
import SettingsIcon from '@mui/icons-material/Settings'
import InventoryIcon from '@mui/icons-material/Inventory'
import ListAltIcon from '@mui/icons-material/ListAlt'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../Context/AuthContext'

// Define menu items for different roles
const adminItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/admin' },
  { text: 'Sales', icon: <SellIcon />, path: '/admin/sales' },
  { text: 'Reports', icon: <ArticleIcon />, path: '/admin/reports' },
  { text: 'Invoices', icon: <ReceiptLongIcon />, path: '/admin/invoices' },
  { text: 'Analytics', icon: <AnalyticsIcon />, path: '/admin/analytics' },
  { text: 'Settings', icon: <SettingsIcon />, path: '/admin/settings' },
  { text: 'Items', icon: <InventoryIcon />, path: '/admin/items' },
  { text: 'Manage Items', icon: <ListAltIcon />, path: '/admin/manage-items' },
]

const userItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/user' },
  { text: 'Invoices', icon: <ReceiptLongIcon />, path: '/user/invoices' },
  { text: 'Items', icon: <InventoryIcon />, path: '/user/items' },
]

export default function Sidebar({ open = true, onClose, isMobile = false }) {
  const location = useLocation()
  const { user } = useAuth()

  // Determine which menu items to show based on user role
  const menuItems = user?.role === 'admin' ? adminItems : userItems

  const sidebarContent = (
    <>
      {/* User Profile Section */}
      <Box sx={{
        px: 3,
        mb: 3,
        textAlign: 'center'
      }}>
        <Avatar
          sx={{
            width: { xs: 50, sm: 60 },
            height: { xs: 50, sm: 60 },
            mx: 'auto',
            mb: 2,
            bgcolor: '#fff',
            color: '#8d6e66',
            fontSize: { xs: '1.2rem', sm: '1.5rem' }
          }}
        >
          {user?.name?.charAt(0) || user?.username?.charAt(0) || 'U'}
        </Avatar>
        <Typography
          variant="h6"
          sx={{
            fontSize: { xs: '1rem', sm: '1.25rem' },
            fontWeight: 'bold',
            mb: 0.5
          }}
        >
          {user?.name || user?.username || 'User'}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            opacity: 0.8,
            fontSize: { xs: '0.75rem', sm: '0.875rem' },
            textTransform: 'capitalize'
          }}
        >
          {user?.role || 'User'}
        </Typography>
      </Box>

      <Divider sx={{ mx: 2, mb: 2, bgcolor: 'rgba(255,255,255,0.2)' }} />

      {/* Navigation Menu */}
      <List sx={{ flexGrow: 1, px: 1 }}>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              component={Link}
              to={item.path}
              onClick={isMobile ? onClose : undefined}
              sx={{
                borderRadius: 2,
                mx: 1,
                color: location.pathname === item.path ? '#8d6e66' : '#fff',
                bgcolor: location.pathname === item.path ? '#fff' : 'transparent',
                '&:hover': {
                  bgcolor: location.pathname === item.path ? '#fff' : 'rgba(255,255,255,0.1)',
                },
                transition: 'all 0.2s ease',
                py: { xs: 1, sm: 1.5 }
              }}
            >
              <ListItemIcon
                sx={{
                  color: 'inherit',
                  minWidth: { xs: 35, sm: 40 }
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.text}
                primaryTypographyProps={{
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  fontWeight: location.pathname === item.path ? 600 : 400
                }}
              />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </>
  );

  if (isMobile) {
    return (
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          '& .MuiDrawer-paper': {
            width: 240,
            border: 'none',
            boxSizing: 'border-box',
            bgcolor: '#8d6e66',
            color: '#fff',
            pt: 4,
            pb: 4,
            display: 'flex',
            flexDirection: 'column'
          },
        }}
      >
        {sidebarContent}
      </Drawer>
    );
  }

  return (
    <Box
      sx={{
        width: 240,
        height: '100vh',
        bgcolor: '#8d6e66',
        color: '#fff',
        pt: 4,
        pb: 4,
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        overflow: 'auto'
      }}
    >
      {sidebarContent}
    </Box>
  );
}