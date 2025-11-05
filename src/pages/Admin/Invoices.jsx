import React, { useState, useRef, useEffect } from "react";
import {
  Box,
  Typography,
  Grid,
  TextField,
  Button,
  IconButton,
  Paper,
  Divider,
  Alert,
  CircularProgress,
  Autocomplete,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip
} from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import { Add, Remove, Receipt, List } from "@mui/icons-material";
import { useReactToPrint } from "react-to-print";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import { invoiceService } from "../../services/invoiceService";
import { itemService } from "../../services/itemService";
import { customerService } from "../../services/customerService";

const Invoice = () => {
  const [tabValue, setTabValue] = useState(0);
  const [items, setItems] = useState([{ name: "", qty: 1, rate: 0, amt: 0, itemId: null }]);
  const [availableItems, setAvailableItems] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [invoiceData, setInvoiceData] = useState({
    invoiceNumber: '',
    date: new Date().toISOString().split('T')[0],
    customerName: '',
    contactNumber: '',
    customerId: null
  });
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const printRef = useRef();
  const latestCreatedInvoiceRef = useRef(null);

  useEffect(() => {
    fetchInitialData();
    if (tabValue === 1) {
      fetchInvoices();
    }
  }, [tabValue]);

  const fetchInitialData = async () => {
    try {
      const [itemsRes, customersRes] = await Promise.all([
        itemService.getItems(),
        customerService.getCustomers()
      ]);
      setAvailableItems(itemsRes.items || []);
      setCustomers(customersRes.customers || []);

      // Generate invoice number
      setInvoiceData(prev => ({
        ...prev,
        invoiceNumber: `INV-${Date.now()}`
      }));
    } catch (err) {
      setError('Failed to load data. Please refresh the page.');
    }
  };

  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const response = await invoiceService.getInvoices();
      // response from service may be shaped as { success, data: paginateResult }
      // or fallback { invoices: [...] }
      let invoicesList = [];
      if (response?.data) {
        // backend: response.data is paginate result
        const pag = response.data;
        invoicesList = pag.docs || pag.invoices || [];
      } else if (response?.docs) {
        invoicesList = response.docs;
      } else if (response?.invoices) {
        invoicesList = response.invoices;
      } else if (Array.isArray(response)) {
        invoicesList = response;
      }

      // If a recently created invoice exists (from this session) and isn't in the server list, merge it so the UI shows it
      const created = latestCreatedInvoiceRef.current;
      if (created && !(invoicesList || []).some(inv => inv._id === created._id)) {
        invoicesList = [created, ...(invoicesList || [])];
        latestCreatedInvoiceRef.current = null;
      }

      setInvoices(invoicesList || []);
    } catch (err) {
      setError('Failed to load invoices.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteInvoice = async (id) => {
    if (!window.confirm('Delete this invoice? This action cannot be undone.')) return;
    try {
      setLoading(true);
      await invoiceService.deleteInvoice(id);
      setInvoices(prev => (prev || []).filter(inv => inv._id !== id));
      setSuccess('Invoice deleted');
    } catch (err) {
      setError(err?.message || 'Failed to delete invoice');
    } finally {
      setLoading(false);
    }
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...items];
    updatedItems[index][field] = value;

    if (field === "qty" || field === "rate") {
      updatedItems[index].amt =
        Number(updatedItems[index].qty) * Number(updatedItems[index].rate);
    }

    // If item is selected from dropdown, update name and rate
    if (field === "itemId" && value) {
      const selectedItem = availableItems.find(item => item._id === value);
      if (selectedItem) {
        updatedItems[index].name = selectedItem.name;
        updatedItems[index].rate = selectedItem.price;
        updatedItems[index].amt = updatedItems[index].qty * selectedItem.price;
      }
    }

    setItems(updatedItems);
  };

  const addItem = () => {
    setItems([...items, { name: "", qty: 1, rate: 0, amt: 0, itemId: null }]);
  };

  const removeItem = (index) => {
    const updatedItems = [...items];
    updatedItems.splice(index, 1);
    setItems(updatedItems);
  };

  const handleCustomerChange = (customerId) => {
    const selectedCustomer = customers.find(customer => customer._id === customerId);
    if (selectedCustomer) {
      setInvoiceData(prev => ({
        ...prev,
        customerId,
        customerName: selectedCustomer.name,
        contactNumber: selectedCustomer.phone || ''
      }));
    }
  };

  const saveInvoice = async () => {
    try {
      setLoading(true);
      setError('');

      // Validate required fields
      if (!invoiceData.customerName || items.some(item => !item.name || item.qty <= 0 || item.rate <= 0)) {
        setError('Please fill in all required fields.');
        return;
      }

      const invoicePayload = {
        invoiceNumber: invoiceData.invoiceNumber,
        // If customerId exists, send the id string; otherwise send customerDetails
        customer: invoiceData.customerId || null,
        customerDetails: invoiceData.customerId ? undefined : { name: invoiceData.customerName, phone: invoiceData.contactNumber },
        items: items.map(item => ({
          // if itemId (selected from catalog) is present, include it as `item` so backend can validate stock
          item: item.itemId || undefined,
          name: item.name,
          quantity: item.qty,
          rate: item.rate,
          amount: item.amt
        })),
        subtotal,
        serviceCharge,
        gstAmount,
        totalAmount: grandTotal,
        status: 'pending'
      };

      const res = await invoiceService.createInvoice(invoicePayload);
      const createdInvoice = res?.data?.invoice || res?.invoice || null;
      setSuccess('Invoice created successfully!');

      // If we have the created invoice from API, prepend to list and switch to view
      if (createdInvoice) {
        // store created invoice so fetchInvoices can merge it if the server list doesn't include it
        latestCreatedInvoiceRef.current = createdInvoice;
        setInvoices(prev => [createdInvoice, ...(prev || [])]);
        setTabValue(1);
      }

      // Reset form
      setItems([{ name: "", qty: 1, rate: 0, amt: 0, itemId: null }]);
      setInvoiceData({
        invoiceNumber: `INV-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        customerName: '',
        contactNumber: '',
        customerId: null
      });

    } catch (err) {
      setError('Failed to save invoice. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const subtotal = items.reduce((acc, item) => acc + item.amt, 0);
  const serviceCharge = 40;
  const gst = 5; // %
  const gstAmount = (subtotal * gst) / 100;
  const grandTotal = subtotal + serviceCharge + gstAmount;

  // Print handler
  const handlePrint = useReactToPrint({
    content: () => printRef.current,
  });

  // PDF handler
  const handleDownloadPDF = async () => {
    const element = printRef.current;
    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");
    const imgProps = pdf.getImageProperties(imgData);
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save(`invoice-${invoiceData.invoiceNumber}.pdf`);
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

  return (
    <Box p={3} sx={{ bgcolor: "#f0f4f8", minHeight: "100vh" }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ color: "#1976d2" }}>
        📋 Invoice Management
      </Typography>

      {/* Tab Navigation */}
      <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
        <Tab icon={<Receipt />} label="Create Invoice" />
        <Tab icon={<List />} label="View Invoices" />
      </Tabs>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      {/* Create Invoice Tab */}
      {tabValue === 0 && (
        <>
          {/* Invoice & Items Wrapper */}
          <Box ref={printRef}>
            {/* Invoice Details */}
            <Paper sx={{ p: 3, mb: 3, bgcolor: "#e3f2fd", borderRadius: 3 }}>
              <Typography variant="subtitle1" gutterBottom fontWeight="bold" sx={{ color: "#0d47a1" }}>
                Invoice Details
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Invoice Number"
                    fullWidth
                    size="small"
                    value={invoiceData.invoiceNumber}
                    onChange={(e) => setInvoiceData(prev => ({ ...prev, invoiceNumber: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Date"
                    type="date"
                    fullWidth
                    size="small"
                    value={invoiceData.date}
                    onChange={(e) => setInvoiceData(prev => ({ ...prev, date: e.target.value }))}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Autocomplete
                    options={customers}
                    getOptionLabel={(option) => option.name || ''}
                    renderInput={(params) => (
                      <TextField {...params} label="Select Customer" size="small" />
                    )}
                    onChange={(event, newValue) => {
                      if (newValue) {
                        handleCustomerChange(newValue._id);
                      } else {
                        setInvoiceData(prev => ({ ...prev, customerId: null, customerName: '', contactNumber: '' }));
                      }
                    }}
                    freeSolo
                    onInputChange={(event, newInputValue) => {
                      if (!customers.find(customer => customer.name === newInputValue)) {
                        setInvoiceData(prev => ({ ...prev, customerName: newInputValue, customerId: null }));
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Contact Number"
                    fullWidth
                    size="small"
                    value={invoiceData.contactNumber}
                    onChange={(e) => setInvoiceData(prev => ({ ...prev, contactNumber: e.target.value }))}
                  />
                </Grid>
              </Grid>
            </Paper>

            {/* Items */}
            <Paper sx={{ p: 3, mb: 3, bgcolor: "#f1f8e9", borderRadius: 3 }}>
              <Typography fontWeight="bold" gutterBottom sx={{ color: "#2e7d32" }}>
                Items
              </Typography>
              {items.map((item, index) => (
                <Paper key={index} sx={{ p: 2, mt: 1, bgcolor: "#ffffff", border: "1px solid #c8e6c9", borderRadius: 3 }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={3}>
                      <Autocomplete
                        options={availableItems}
                        getOptionLabel={(option) => option.name || ''}
                        renderInput={(params) => (
                          <TextField {...params} label="Item Name" size="small" />
                        )}
                        value={availableItems.find(availableItem => availableItem._id === item.itemId) || null}
                        onChange={(event, newValue) => {
                          if (newValue) {
                            handleItemChange(index, "itemId", newValue._id);
                          } else {
                            handleItemChange(index, "itemId", null);
                            handleItemChange(index, "name", "");
                            handleItemChange(index, "rate", 0);
                          }
                        }}
                        freeSolo
                        onInputChange={(event, newInputValue) => {
                          if (!availableItems.find(availableItem => availableItem.name === newInputValue)) {
                            handleItemChange(index, "name", newInputValue);
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Box display="flex" alignItems="center">
                        <IconButton onClick={() => handleItemChange(index, "qty", Math.max(1, item.qty - 1))} sx={{ color: "#2e7d32" }}>
                          <Remove />
                        </IconButton>
                        <TextField
                          value={item.qty}
                          size="small"
                          sx={{ width: "60px", mx: 1 }}
                          onChange={(e) => handleItemChange(index, "qty", Number(e.target.value))}
                        />
                        <IconButton onClick={() => handleItemChange(index, "qty", item.qty + 1)} sx={{ color: "#2e7d32" }}>
                          <Add />
                        </IconButton>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <TextField
                        label="Rate"
                        type="number"
                        fullWidth
                        size="small"
                        value={item.rate}
                        onChange={(e) => handleItemChange(index, "rate", Number(e.target.value))}
                      />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <TextField label="Amount" fullWidth size="small" value={formatCurrency(item.amt)} disabled />
                    </Grid>
                    <Grid item xs={12} sm={2}>
                      <Button color="error" variant="outlined" onClick={() => removeItem(index)}>
                        Remove
                      </Button>
                    </Grid>
                  </Grid>
                </Paper>
              ))}
              <Button variant="contained" sx={{ mt: 2, bgcolor: "#1976d2", "&:hover": { bgcolor: "#1565c0" } }} onClick={addItem}>
                + Add Item
              </Button>
            </Paper>

            {/* Coupon & Totals */}
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField label="Any Coupon / Discount" fullWidth size="small" sx={{ bgcolor: "#ffffff" }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <Paper sx={{ p: 3, bgcolor: "#e8f5e9", borderRadius: 3 }}>
                  <Typography>Subtotal: {formatCurrency(subtotal)}</Typography>
                  <Typography>Service Charge: {formatCurrency(serviceCharge)}</Typography>
                  <Typography>GST ({gst}%): {formatCurrency(gstAmount)}</Typography>
                  <Divider sx={{ my: 1 }} />
                  <Typography fontWeight="bold" sx={{ color: "#2e7d32" }}>
                    Grand Total: {formatCurrency(grandTotal)}
                  </Typography>
                </Paper>
              </Grid>
            </Grid>
          </Box>

          {/* Action Buttons */}
          <Box mt={3} display="flex" gap={2}>
            <Button
              variant="contained"
              sx={{ bgcolor: "#2e7d32", "&:hover": { bgcolor: "#1b5e20" } }}
              onClick={saveInvoice}
              disabled={loading}
            >
              {loading ? <CircularProgress size={24} /> : "Save Invoice"}
            </Button>
            <Button
              variant="contained"
              sx={{ bgcolor: "#1976d2", "&:hover": { bgcolor: "#1565c0" } }}
              onClick={handlePrint}
            >
              Print Invoice
            </Button>
            <Button
              variant="outlined"
              sx={{ color: "#2e7d32", borderColor: "#2e7d32", "&:hover": { borderColor: "#1b5e20", color: "#1b5e20" } }}
              onClick={handleDownloadPDF}
            >
              Save as PDF
            </Button>
          </Box>
        </>
      )}

      {/* View Invoices Tab */}
      {tabValue === 1 && (
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="h6" gutterBottom>
            All Invoices
          </Typography>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Invoice #</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Total Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {invoices.length > 0 ? (
                    invoices.map((invoice) => (
                      <TableRow key={invoice._id}>
                        <TableCell>{invoice.invoiceNumber}</TableCell>
                        <TableCell>{invoice.customer?.name || 'Unknown'}</TableCell>
                        <TableCell>{new Date(invoice.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>{formatCurrency(invoice.totalAmount || 0)}</TableCell>
                        <TableCell>
                          <Chip
                            label={invoice.status || 'Pending'}
                            color={getStatusColor(invoice.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton size="small" color="error" onClick={() => handleDeleteInvoice(invoice._id)}>
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} sx={{ textAlign: 'center', py: 4 }}>
                        No invoices found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      )}
    </Box>
  );
};

export default Invoice;
