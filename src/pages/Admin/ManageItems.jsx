
import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  TextField,
  Button,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Paper,
} from "@mui/material";
import { styled } from "@mui/system";
import ImageIcon from "@mui/icons-material/Image";
import { itemService } from "../../services/itemService";

const UploadBox = styled(Box)({
  width: 150,
  height: 150,
  border: "2px dashed #00ACC1",
  borderRadius: 10,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#E0F7FA",
  cursor: "pointer",
});

const ManageItems = () => {
  const [items, setItems] = useState([]);

  const [form, setForm] = useState({
    id: null,
    name: "",
    qty: "",
    minQty: "",
    price: "",
    sku: "",
    costPrice: "",
    unit: "piece",
    tax: 18,
    supplier: "",
    category: "Veg",
    description: "",
    image: null,
  });

  const [preview, setPreview] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm({ ...form, image: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  // Fetch items from API
  useEffect(() => {
    const load = async () => {
      try {
        const res = await itemService.getItems();
        const list = res.data?.items || res.items || [];
        // Normalize to local shape
        setItems(list.map(i => ({
          id: i._id,
          name: i.name,
          qty: i.stock?.current ?? i.stock ?? 0,
          minQty: i.stock?.minimum ?? 0,
          price: i.price,
          category: i.category,
          description: i.description,
          image: i.images?.[0]?.url || i.image || null,
          raw: i
        })));
      } catch (err) {
        console.error('Failed to load items', err);
      }
    };
    load();
  }, []);

  const handleSubmit = async () => {
    if (!form.name || !form.qty || !form.price) return;
    try {
      // Convert image file to data URL if present
      let images = undefined;
      if (form.image && form.image instanceof File) {
        const toBase64 = (file) => new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.readAsDataURL(file);
          reader.onload = () => resolve(reader.result);
          reader.onerror = (error) => reject(error);
        });
        const dataUrl = await toBase64(form.image);
        images = [{ url: dataUrl, alt: form.name }];
      }

      const payload = {
        name: form.name,
        description: form.description,
        category: form.category,
        sku: form.sku || `SKU${Date.now()}`,
        price: Number(form.price),
        costPrice: Number(form.costPrice || 0),
        unit: form.unit || 'piece',
        stock: Number(form.qty),
        tax: Number(form.tax || 0),
        supplier: form.supplier || undefined,
        images
      };

      if (form.id) {
        // Update existing
        await itemService.updateItem(form.id, payload);
      } else {
        const res = await itemService.createItem(payload);
      }

      // Refresh list
      const res2 = await itemService.getItems();
      const list = res2.data?.items || res2.items || [];
      setItems(list.map(i => ({
        id: i._id,
        name: i.name,
        qty: i.stock?.current ?? i.stock ?? 0,
        minQty: i.stock?.minimum ?? 0,
        price: i.price,
        category: i.category,
        description: i.description,
        image: i.images?.[0]?.url || i.image || null,
        raw: i
      })));

      // Reset form
      setForm({
        id: null,
        name: "",
        qty: "",
        minQty: "",
        price: "",
        category: "Veg",
        description: "",
        image: null,
      });
      setPreview(null);
    } catch (err) {
      console.error('Error saving item', err);
      alert(err.message || 'Failed to save item');
    }
  };

  const handleEdit = (item) => {
    setForm({
      id: item.id,
      sku: item.raw?.sku || '',
      name: item.name,
      qty: item.qty,
      minQty: item.minQty,
      price: item.price,
      category: item.category,
      description: item.description || "",
      image: null,
      costPrice: item.raw?.costPrice || '',
      unit: item.raw?.unit || 'piece',
      tax: item.raw?.tax?.gst || item.raw?.tax || 18,
      supplier: item.raw?.supplier?.name || ''
    });
    setPreview(item.image || null);
  };

  const handleDelete = async (itemId) => {
    // Ask whether to permanently delete or archive (soft delete)
    const permanent = confirm('Permanently delete this item from the database?\nClick OK to permanently delete, Cancel to archive (soft delete).');
    try {
      await itemService.deleteItem(itemId, permanent);
      setItems(items.filter(i => i.id !== itemId));
    } catch (err) {
      console.error('Delete failed', err);
      alert(err.message || 'Failed to delete item');
    }
  };

  return (
    <Box p={4} sx={{ bgcolor: "#F9F9F9", minHeight: "100vh" }}>
      <Typography
        variant="h5"
        fontWeight="bold"
        gutterBottom
        sx={{ color: "#00897B" }}
      >
        📋 Manage Items
      </Typography>

      <Card sx={{ mb: 3, p: 2, boxShadow: 3, borderRadius: 3 }}>
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Item Name"
                name="name"
                value={form.name}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                fullWidth
                label="Current Qty"
                name="qty"
                type="number"
                value={form.qty}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                fullWidth
                label="Min Qty"
                name="minQty"
                type="number"
                value={form.minQty}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                fullWidth
                label="Price per Unit"
                name="price"
                type="number"
                value={form.price}
                onChange={handleChange}
              />
            </Grid>
            <Grid item xs={6} sm={3} md={2}>
              <TextField
                select
                fullWidth
                label="Category"
                name="category"
                value={form.category}
                onChange={handleChange}
              >
                <MenuItem value="Veg">Veg</MenuItem>
                <MenuItem value="Non-Veg">Non-Veg</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Item Description"
                name="description"
                value={form.description}
                onChange={handleChange}
              />
            </Grid>

            {/* Upload */}
            <Grid item xs={12} sm={4} md={3}>
              <UploadBox>
                {preview ? (
                  <img
                    src={preview}
                    alt="preview"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      borderRadius: 10,
                    }}
                  />
                ) : (
                  <ImageIcon fontSize="large" sx={{ color: "#00897B" }} />
                )}
              </UploadBox>
              <Button
                fullWidth
                variant="contained"
                component="label"
                sx={{
                  mt: 1,
                  bgcolor: "#00897B",
                  "&:hover": { bgcolor: "#00695C" },
                }}
              >
                Upload
                <input hidden type="file" accept="image/*" onChange={handleImage} />
              </Button>
            </Grid>

            <Grid item xs={12} sm={4} md={3} display="flex" alignItems="center">
              <Button
                fullWidth
                variant="contained"
                sx={{
                  bgcolor: "#FF7043",
                  "&:hover": { bgcolor: "#E64A19" },
                  fontWeight: "bold",
                }}
                onClick={handleSubmit}
              >
                {form.id ? "Update Item" : "Add Item"}
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Items Table */}
      <Paper sx={{ borderRadius: 3, boxShadow: 3 }}>
        <Table>
          <TableHead sx={{ bgcolor: "#00897B" }}>
            <TableRow>
              <TableCell sx={{ color: "white" }}>Image</TableCell>
              <TableCell sx={{ color: "white" }}>Item Name</TableCell>
              <TableCell sx={{ color: "white" }}>Current Qty</TableCell>
              <TableCell sx={{ color: "white" }}>Min Qty</TableCell>
              <TableCell sx={{ color: "white" }}>Price per Unit</TableCell>
              <TableCell sx={{ color: "white" }}>Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id} hover>
                <TableCell>
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      width={40}
                      height={40}
                      style={{ borderRadius: 5 }}
                    />
                  ) : (
                    <ImageIcon sx={{ color: "#90A4AE" }} />
                  )}
                </TableCell>
                <TableCell>{item.name}</TableCell>
                <TableCell>{item.qty}</TableCell>
                <TableCell>{item.minQty}</TableCell>
                <TableCell>₹{item.price}</TableCell>
                <TableCell>
                  <Button
                    size="small"
                    variant="outlined"
                    sx={{
                      borderColor: "#FF7043",
                      color: "#FF7043",
                      "&:hover": { bgcolor: "#FFEBE0" },
                      mr: 1,
                    }}
                    onClick={() => handleEdit(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    color="error"
                    onClick={() => handleDelete(item.id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </Box>
  );
};

export default ManageItems;

