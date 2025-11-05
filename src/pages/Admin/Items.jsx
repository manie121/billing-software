import React, { useState, useEffect } from 'react'
import {
  Box,
  Grid,
  Card,
  CardMedia,
  CardContent,
  Typography,
  TextField,
  Chip,
  Stack,
  CircularProgress,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import { itemService } from '../../services/itemService'

export default function Items() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [categories, setCategories] = useState(['All'])
  const [showAddDialog, setShowAddDialog] = useState(false)
  // removed test tool UI - CRUD done in Manage Items
  const [addLoading, setAddLoading] = useState(false)

  // Form data for new item
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    sku: '',
    price: '',
    costPrice: '',
    unit: 'piece',
    stock: '',
    tax: 18,
    supplier: ''
  })

  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await itemService.getItems()
      const list = response.data?.items || response.items || []
      setItems(list)

      // Extract unique categories
      const uniqueCategories = ['All', ...new Set(list.map(item => item.category).filter(Boolean))]
      setCategories(uniqueCategories)
    } catch (err) {
      setError('Failed to load items. Please try again.')
      console.error('Error fetching items:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleAddItem = async () => {
    if (!formData.name || !formData.price || !formData.sku) {
      setError('Please fill in required fields: Name, SKU, and Price')
      return
    }

    try {
      setAddLoading(true)
      setError('')

      const newItem = {
        ...formData,
        price: parseFloat(formData.price),
        costPrice: parseFloat(formData.costPrice) || 0,
        stock: parseInt(formData.stock) || 0,
        tax: parseFloat(formData.tax) || 0,
        sku: formData.sku.toUpperCase()
      }

      await itemService.createItem(newItem)

      // Reset form and close dialog
      setFormData({
        name: '',
        description: '',
        category: '',
        sku: '',
        price: '',
        costPrice: '',
        unit: 'piece',
        stock: '',
        tax: 18,
        supplier: ''
      })
      setShowAddDialog(false)

      // Refresh items list
      await fetchItems()

    } catch (err) {
      setError(err.message || 'Failed to add item')
    } finally {
      setAddLoading(false)
    }
  }

  const filteredItems = items.filter(item =>
    (selectedCategory === 'All' || item.category === selectedCategory)
    && item.name.toLowerCase().includes(search.toLowerCase())
  )

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(price)
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress size={60} />
      </Box>
    )
  }

  // Testing tool removed — ManageItems provides admin CRUD

  return (
    <Box sx={{ p: 4, bgcolor: '#f9f9f9', minHeight: '100vh' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" gutterBottom sx={{ mb: 0, fontWeight: 700 }}>
          Items Management
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setShowAddDialog(true)}
            sx={{ borderRadius: 3 }}
          >
            Add New Item
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Search Bar */}
      <TextField
        placeholder="Search items..."
        variant="outlined"
        fullWidth
        sx={{ mb: 3, bgcolor: '#fff', borderRadius: 2 }}
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      {/* Category Chips */}
      <Stack direction="row" spacing={1} sx={{ mb: 3, flexWrap: 'wrap' }}>
        {categories.map(cat => (
          <Chip
            key={cat}
            label={cat}
            color={selectedCategory === cat ? 'success' : 'default'}
            onClick={() => setSelectedCategory(cat)}
            clickable
            sx={{ fontWeight: 600, mb: 1 }}
          />
        ))}
      </Stack>

      {/* Items Grid */}
      <Grid container spacing={3}>
        {filteredItems.map(item => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={item._id}>
            <Card
              sx={{
                borderRadius: 3,
                boxShadow: 3,
                transition: '0.3s',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                '&:hover': { transform: 'scale(1.03)' }
              }}
            >
              <CardMedia
                component="img"
                height="140"
                image={item.images?.[0]?.url || item.image || 'https://images.unsplash.com/photo-1606316301254-28ae2d9ae04b?auto=format&fit=crop&w=500&q=80'}
                alt={item.name}
                sx={{ objectFit: 'cover' }}
              />
              <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, mb: 1 }}>{item.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ minHeight: '40px', mb: 1 }}>
                    {item.description || 'No description available'}
                  </Typography>
                  {item.category && (
                    <Chip
                      label={item.category}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ mb: 1 }}
                    />
                  )}
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#2E7D32' }}>
                    {formatPrice(item.price || 0)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Stock: {item.stock?.current ?? item.stock ?? 0}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}

        {filteredItems.length === 0 && !loading && (
          <Grid item xs={12}>
            <Typography variant="h6" sx={{ textAlign: 'center', color: 'text.secondary', py: 4 }}>
              {search || selectedCategory !== 'All' ? 'No items found matching your criteria.' : 'No items available.'}
            </Typography>
          </Grid>
        )}
      </Grid>

      {/* Add Item Dialog */}
      <Dialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Add New Item
          </Typography>
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Item Name *"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="SKU *"
                name="sku"
                value={formData.sku}
                onChange={handleInputChange}
                required
                helperText="Unique identifier (will be converted to uppercase)"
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
                rows={3}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                helperText="e.g., Main Course, Starters, Desserts"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Unit</InputLabel>
                <Select
                  name="unit"
                  value={formData.unit}
                  onChange={handleInputChange}
                  label="Unit"
                >
                  <MenuItem value="piece">Piece</MenuItem>
                  <MenuItem value="kg">Kilogram</MenuItem>
                  <MenuItem value="liter">Liter</MenuItem>
                  <MenuItem value="box">Box</MenuItem>
                  <MenuItem value="packet">Packet</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Selling Price (₹) *"
                name="price"
                type="number"
                value={formData.price}
                onChange={handleInputChange}
                required
                inputProps={{ min: 0, step: 0.01 }}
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
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Initial Stock"
                name="stock"
                type="number"
                value={formData.stock}
                onChange={handleInputChange}
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Tax (%)"
                name="tax"
                type="number"
                value={formData.tax}
                onChange={handleInputChange}
                inputProps={{ min: 0, max: 100, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Supplier"
                name="supplier"
                value={formData.supplier}
                onChange={handleInputChange}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button
            onClick={() => setShowAddDialog(false)}
            disabled={addLoading}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleAddItem}
            disabled={addLoading}
            sx={{ minWidth: 120 }}
          >
            {addLoading ? <CircularProgress size={20} /> : 'Add Item'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
