
import React from "react";
import { Box, Typography, Grid, Paper, Button } from "@mui/material";
import SettingsIcon from "@mui/icons-material/Settings";
import LocalAtmIcon from "@mui/icons-material/LocalAtm";
import BusinessIcon from "@mui/icons-material/Business";
import PrintIcon from "@mui/icons-material/Print";

const Settings = () => {
  const settingsOptions = [
    {
      title: "Tax Configuration",
      description: "Set GST, service tax, and other tax rates.",
      icon: <LocalAtmIcon sx={{ fontSize: 40, color: "#1976d2" }} />,
      action: () => alert("Open Tax Configuration"),
    },
    {
      title: "Business Info",
      description: "Update company name, address, contact, and logo.",
      icon: <BusinessIcon sx={{ fontSize: 40, color: "#2e7d32" }} />,
      action: () => alert("Open Business Info"),
    },
    {
      title: "Payment Methods",
      description: "Configure accepted payment methods: Cash, Card, UPI, etc.",
      icon: <SettingsIcon sx={{ fontSize: 40, color: "#ff9800" }} />,
      action: () => alert("Open Payment Methods"),
    },
    {
      title: "Printer Settings",
      description: "Setup default printer, page layout, and print options.",
      icon: <PrintIcon sx={{ fontSize: 40, color: "#9c27b0" }} />,
      action: () => alert("Open Printer Settings"),
    },
  ];

  return (
    <Box p={3} sx={{ bgcolor: "#f0f4f8", minHeight: "100vh" }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ color: "#1976d2" }}>
        ⚙️ Settings
      </Typography>

      <Grid container spacing={3}>
        {settingsOptions.map((option) => (
          <Grid item xs={12} sm={6} md={3} key={option.title}>
            <Paper
              sx={{
                p: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "space-between",
                borderRadius: 3,
                boxShadow: "0px 3px 10px rgba(0,0,0,0.05)",
                height: "180px",
                textAlign: "center",
                bgcolor: "#ffffff",
                "&:hover": { boxShadow: "0px 5px 15px rgba(0,0,0,0.15)", cursor: "pointer" },
              }}
              onClick={option.action}
            >
              {option.icon}
              <Typography variant="h6" fontWeight="bold" sx={{ mt: 1 }}>
                {option.title}
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, color: "#555" }}>
                {option.description}
              </Typography>
              <Button
                variant="contained"
                size="small"
                sx={{ mt: 2, bgcolor: "#1976d2", "&:hover": { bgcolor: "#1565c0" } }}
                onClick={option.action}
              >
                Configure
              </Button>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Settings;
