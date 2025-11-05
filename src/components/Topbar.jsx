import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Avatar,
  InputAdornment,
  Menu,
  MenuItem,
  IconButton,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import NotificationsIcon from "@mui/icons-material/Notifications";
import PendingIcon from "@mui/icons-material/Pending";
import MenuIcon from "@mui/icons-material/Menu";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

export default function Topbar({ onMenuClick, isMobile = false }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const theme = useTheme();
  const isTablet = useMediaQuery(theme.breakpoints.down('lg'));

  const handleAvatarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleMenuClick = (option) => {
    handleClose();

    if (option === "Logout") {
      logout(); // clear user from localStorage/context
      navigate("/login"); // ✅ go back to login page
    } else {
      alert(`Clicked ${option}`);
    }
  };

  return (
    <Box
      sx={{
        height: { xs: 64, sm: 80 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        px: { xs: 2, sm: 4 },
        bgcolor: "#7b5d5a",
        color: "#fff",
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 1100,
      }}
    >
      {/* Left Section */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        {/* Mobile Menu Button */}
        {isMobile && (
          <IconButton
            onClick={onMenuClick}
            sx={{
              color: "#fff",
              mr: 1
            }}
          >
            <MenuIcon />
          </IconButton>
        )}

        {/* Search Bar */}
        {!isMobile && (
          <TextField
            variant="outlined"
            placeholder="Search..."
            size="small"
            sx={{
              width: { sm: 250, md: 300, lg: 420 },
              "& .MuiOutlinedInput-root": {
                bgcolor: "#fff",
                "& fieldset": { borderColor: "rgba(0,0,0,0.1)" },
                "&:hover fieldset": { borderColor: "rgba(0,0,0,0.2)" },
                "&.Mui-focused fieldset": { borderColor: "#7b5d5a" },
              }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        )}

        {/* Mobile Search Button */}
        {isMobile && (
          <IconButton sx={{ color: "#fff" }}>
            <SearchIcon />
          </IconButton>
        )}
      </Box>

      {/* Center Section - Title for mobile */}
      {isMobile && (
        <Typography
          variant="h6"
          sx={{
            fontWeight: 'bold',
            fontSize: '1.1rem',
            color: '#fff'
          }}
        >
          Billing Software
        </Typography>
      )}

      {/* Right Section */}
      <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 2 } }}>
        {/* Dashboard Button - Hidden on mobile */}
        {!isMobile && (
          <Button
            variant="contained"
            sx={{
              textTransform: "none",
              display: { xs: 'none', md: 'flex' }
            }}
          >
            Dashboard
          </Button>
        )}

        {/* Notifications */}
        <IconButton
          sx={{
            color: "#fff",
            position: 'relative'
          }}
        >
          <NotificationsIcon />
        </IconButton>

        {/* Pending Icon */}
        <IconButton sx={{ color: "#fff" }}>
          <PendingIcon />
        </IconButton>

        {/* User Avatar and Menu */}
        <IconButton onClick={handleAvatarClick} sx={{ p: 0.5 }}>
          <Avatar
            sx={{
              width: { xs: 32, sm: 40 },
              height: { xs: 32, sm: 40 },
              bgcolor: user?.role === 'admin' ? "#3f51b5" : "#ff9800",
              fontSize: { xs: '0.875rem', sm: '1rem' },
              fontWeight: 'bold'
            }}
          >
            {user?.username?.charAt(0)?.toUpperCase() || "U"}
          </Avatar>
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
          PaperProps={{
            sx: {
              mt: 1,
              minWidth: 160,
            }
          }}
        >
          <MenuItem onClick={() => handleMenuClick("Profile")}>Profile</MenuItem>
          <MenuItem onClick={() => handleMenuClick("Settings")}>Settings</MenuItem>
          <MenuItem onClick={() => handleMenuClick("Logout")} sx={{ color: 'error.main' }}>
            Logout
          </MenuItem>
        </Menu>
      </Box>
    </Box>
  );
}
