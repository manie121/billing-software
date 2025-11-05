import React, { useState, useRef } from "react";
import {
  Box,
  Typography,
  TextField,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Button,
  Chip,
  Stack,
  Modal,
  Divider,
} from "@mui/material";

const Sales = () => {
  const [sales] = useState([
    { id: "INV-001", date: "2025-09-25", customer: "Rahul Sharma", items: 3, total: 1250, status: "Paid", paymentMethod: "Cash" },
    { id: "INV-002", date: "2025-09-25", customer: "Anita Verma", items: 2, total: 850, status: "Pending", paymentMethod: "Card" },
    { id: "INV-003", date: "2025-09-24", customer: "Amit Singh", items: 5, total: 2200, status: "Paid", paymentMethod: "UPI" },
  ]);

  const [search, setSearch] = useState("");
  const [selectedSale, setSelectedSale] = useState(null);
  const printRef = useRef();

  const filteredSales = sales.filter(
    (sale) =>
      sale.customer.toLowerCase().includes(search.toLowerCase()) ||
      sale.id.toLowerCase().includes(search.toLowerCase())
  );

  const totalRevenue = filteredSales.reduce((acc, sale) => acc + sale.total, 0);

  const handlePrint = (sale) => {
    setSelectedSale(sale);
    setTimeout(() => {
      const printContents = printRef.current.innerHTML;
      const originalContents = document.body.innerHTML;
      document.body.innerHTML = printContents;
      window.print();
      document.body.innerHTML = originalContents;
      window.location.reload();
    }, 100);
  };

  return (
    <Box p={3} sx={{ bgcolor: "#f0f4f8", minHeight: "100vh" }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ color: "#1976d2" }}>
        📊 Sales Report
      </Typography>

      {/* Search bar */}
      <TextField
        label="Search by Invoice ID / Customer"
        variant="outlined"
        fullWidth
        size="small"
        sx={{ mb: 3, bgcolor: "#ffffff", borderRadius: 1 }}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* Sales Table */}
      <Paper sx={{ p: 2, bgcolor: "#ffffff", borderRadius: 3, boxShadow: "0px 3px 10px rgba(0,0,0,0.05)" }}>
        <Table>
          <TableHead sx={{ bgcolor: "#e3f2fd" }}>
            <TableRow>
              <TableCell><b>Invoice ID</b></TableCell>
              <TableCell><b>Date</b></TableCell>
              <TableCell><b>Customer</b></TableCell>
              <TableCell align="center"><b>Items</b></TableCell>
              <TableCell align="right"><b>Total (₹)</b></TableCell>
              <TableCell align="center"><b>Status</b></TableCell>
              <TableCell align="center"><b>Payment</b></TableCell>
              <TableCell align="center"><b>Action</b></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredSales.map((sale) => (
              <TableRow key={sale.id} sx={{ "&:hover": { bgcolor: "#f1f8e9" } }}>
                <TableCell>{sale.id}</TableCell>
                <TableCell>{sale.date}</TableCell>
                <TableCell>{sale.customer}</TableCell>
                <TableCell align="center">{sale.items}</TableCell>
                <TableCell align="right">₹{sale.total}</TableCell>
                <TableCell align="center">
                  <Chip label={sale.status} color={sale.status === "Paid" ? "success" : "warning"} size="small" />
                </TableCell>
                <TableCell align="center">{sale.paymentMethod}</TableCell>
                <TableCell align="center">
                  <Stack direction="row" spacing={1} justifyContent="center">
                    <Button size="small" variant="outlined" color="primary" onClick={() => setSelectedSale(sale)}>
                      View
                    </Button>
                    <Button size="small" variant="contained" color="secondary" onClick={() => handlePrint(sale)}>
                      Print
                    </Button>
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
            {filteredSales.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  No sales found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

      {/* Summary */}
      <Paper sx={{ mt: 3, p: 3, bgcolor: "#e3f2fd", borderRadius: 3, boxShadow: "0px 3px 10px rgba(0,0,0,0.05)" }}>
        <Typography fontWeight="bold" sx={{ color: "#1976d2", fontSize: 18 }}>
          💰 Total Revenue: ₹{totalRevenue}
        </Typography>
      </Paper>

      {/* View Invoice Modal */}
      <Modal open={!!selectedSale} onClose={() => setSelectedSale(null)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 400,
            bgcolor: "#fff",
            borderRadius: 2,
            p: 3,
            boxShadow: 24,
          }}
        >
          {selectedSale && (
            <>
              <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                Invoice: {selectedSale.id}
              </Typography>
              <Divider sx={{ mb: 1 }} />
              <Typography><b>Date:</b> {selectedSale.date}</Typography>
              <Typography><b>Customer:</b> {selectedSale.customer}</Typography>
              <Typography><b>Items:</b> {selectedSale.items}</Typography>
              <Typography><b>Total:</b> ₹{selectedSale.total}</Typography>
              <Typography><b>Status:</b> {selectedSale.status}</Typography>
              <Typography><b>Payment Method:</b> {selectedSale.paymentMethod}</Typography>
              <Button
                variant="contained"
                sx={{ mt: 2 }}
                onClick={() => handlePrint(selectedSale)}
              >
                Print Invoice
              </Button>
            </>
          )}
        </Box>
      </Modal>

      {/* Hidden printable area */}
      <Box sx={{ display: "none" }}>
        <Paper ref={printRef} sx={{ p: 3 }}>
          {selectedSale && (
            <>
              <Typography variant="h5" fontWeight="bold" gutterBottom>
                Invoice: {selectedSale.id}
              </Typography>
              <Divider sx={{ mb: 1 }} />
              <Typography><b>Date:</b> {selectedSale.date}</Typography>
              <Typography><b>Customer:</b> {selectedSale.customer}</Typography>
              <Typography><b>Items:</b> {selectedSale.items}</Typography>
              <Typography><b>Total:</b> ₹{selectedSale.total}</Typography>
              <Typography><b>Status:</b> {selectedSale.status}</Typography>
              <Typography><b>Payment Method:</b> {selectedSale.paymentMethod}</Typography>
            </>
          )}
        </Paper>
      </Box>
    </Box>
  );
};

export default Sales;
