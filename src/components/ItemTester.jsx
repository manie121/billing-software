import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Grid,
  Paper,
  Divider,
  Chip
} from '@mui/material';
import { itemService } from '../services/itemService';

const ItemTester = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [testType, setTestType] = useState('');

  // Form data for creating new item
  const [formData, setFormData] = useState({
    name: 'Test Pizza',
    description: 'A delicious test pizza for database testing',
    category: 'Main Course',
    sku: 'TEST001',
    price: 599,
    costPrice: 300,
    unit: 'piece',
    stock: 50,
    tax: 18,
    supplier: 'Test Supplier'
  });

  const [fetchedItems, setFetchedItems] = useState([]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const testCreateItem = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    setTestType('create');

    try {
      // Check if user is logged in
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }

      // Validate required fields
      if (!formData.name || !formData.sku || !formData.price) {
        throw new Error('Please fill in required fields: Name, SKU, and Price');
      }

      const response = await itemService.createItem({
        ...formData,
        price: parseFloat(formData.price),
        costPrice: parseFloat(formData.costPrice) || 0,
        stock: parseInt(formData.stock) || 0,
        tax: parseFloat(formData.tax) || 0,
        sku: formData.sku.toUpperCase()
      });

      setResult(response);
      setError('');

      // Generate new SKU for next test
      const currentSku = formData.sku;
      const number = currentSku.match(/\d+$/);
      if (number) {
        const nextNumber = parseInt(number[0]) + 1;
        const newSku = currentSku.replace(/\d+$/, String(nextNumber).padStart(3, '0'));
        setFormData(prev => ({ ...prev, sku: newSku }));
      }

    } catch (err) {
      console.error('Create item error:', err);
      setError(err.message || 'Failed to create item');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const testFetchItems = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    setTestType('fetch');

    try {
      const response = await itemService.getItems();
      setFetchedItems(response.items || response.data?.items || []);
      setResult(response);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to fetch items');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const testDatabaseConnection = async () => {
    setLoading(true);
    setError('');
    setResult(null);
    setTestType('connection');

    try {
      // Check if user is logged in
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found. Please login first.');
      }

      // Try to fetch items to test connection
      const response = await fetch('http://localhost:5001/api/items', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorData}`);
      }

      const data = await response.json();
      setResult({
        status: 'Connected',
        message: 'Database connection successful',
        backend: 'http://localhost:5001',
        itemsCount: data.data?.length || data.items?.length || 0,
        data: data
      });
      setError('');
    } catch (err) {
      console.error('Connection test error:', err);
      setError(`Connection failed: ${err.message}`);
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, mb: 3 }}>
        🧪 Database Item Testing Tool
      </Typography>

      <Grid container spacing={3}>
        {/* Test Controls */}
        <Grid item xs={12} md={6}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🔧 Test Controls
              </Typography>

              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 3 }}>
                <Button
                  variant="contained"
                  onClick={testDatabaseConnection}
                  disabled={loading}
                  color="info"
                >
                  Test Database Connection
                </Button>
                <Button
                  variant="contained"
                  onClick={testFetchItems}
                  disabled={loading}
                  color="success"
                >
                  Fetch All Items
                </Button>
                <Button
                  variant="contained"
                  onClick={testCreateItem}
                  disabled={loading}
                  color="primary"
                >
                  Create Test Item
                </Button>
              </Box>

              {loading && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <CircularProgress size={20} />
                  <Typography>Testing {testType}...</Typography>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Create Item Form */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📝 New Item Form
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Item Name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="SKU"
                    name="sku"
                    value={formData.sku}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Description"
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    multiline
                    rows={2}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Unit"
                    name="unit"
                    value={formData.unit}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Price (₹)"
                    name="price"
                    type="number"
                    value={formData.price}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Cost Price (₹)"
                    name="costPrice"
                    type="number"
                    value={formData.costPrice}
                    onChange={handleInputChange}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Stock"
                    name="stock"
                    type="number"
                    value={formData.stock}
                    onChange={handleInputChange}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Results Panel */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                📊 Test Results
              </Typography>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  <strong>Error:</strong> {error}
                </Alert>
              )}

              {result && (
                <Paper sx={{ p: 2, bgcolor: 'grey.50' }}>
                  <Typography variant="subtitle2" gutterBottom>
                    ✅ Success Response:
                  </Typography>
                  <pre style={{
                    fontSize: '12px',
                    overflow: 'auto',
                    maxHeight: '300px',
                    background: '#f5f5f5',
                    padding: '10px',
                    borderRadius: '4px'
                  }}>
                    {JSON.stringify(result, null, 2)}
                  </pre>
                </Paper>
              )}

              {fetchedItems.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    📦 Fetched Items ({fetchedItems.length}):
                  </Typography>
                  <Box sx={{ maxHeight: '300px', overflow: 'auto' }}>
                    {fetchedItems.map((item, index) => (
                      <Chip
                        key={item._id || index}
                        label={`${item.name} - ₹${item.price}`}
                        sx={{ m: 0.5 }}
                        color="primary"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Connection Status */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                🔌 Connection Info
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                <strong>Backend URL:</strong> http://localhost:5001/api
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                <strong>Items Endpoint:</strong> /api/items
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                <strong>Auth Token:</strong> {localStorage.getItem('token') ? '✅ Present' : '❌ Missing'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                <strong>User:</strong> {localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')).email || 'Logged in' : '❌ Not logged in'}
              </Typography>

              {!localStorage.getItem('token') && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  <strong>Authentication Required:</strong> Please login first to test database operations.
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ItemTester;