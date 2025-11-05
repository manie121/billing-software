import api from './api';

export const itemService = {
  // Get all items
  getItems: async (params = {}) => {
    try {
      const response = await api.get('/items', { params });
      return response.data;
    } catch (error) {
      // Return fallback data if API fails
      return {
        items: [
          { _id: '1', name: 'Margherita Pizza', description: 'Classic cheese and tomato pizza', price: 499, category: 'Main', stock: 25 },
          { _id: '2', name: 'Veg Burger', description: 'Grilled veggie patty with lettuce', price: 299, category: 'Main', stock: 30 },
          { _id: '3', name: 'Chocolate Brownie', description: 'Rich chocolate brownie', price: 199, category: 'Dessert', stock: 15 },
          { _id: '4', name: 'Caesar Salad', description: 'Fresh romaine lettuce with dressing', price: 249, category: 'Starters', stock: 20 }
        ]
      };
    }
  },

  // Get single item
  getItem: async (id) => {
    try {
      const response = await api.get(`/items/${id}`);
      return response.data;
    } catch (error) {
      // Return fallback data if API fails
      const fallbackItems = [
        { _id: '1', name: 'Margherita Pizza', description: 'Classic cheese and tomato pizza', price: 499, category: 'Main', stock: 25 },
        { _id: '2', name: 'Veg Burger', description: 'Grilled veggie patty with lettuce', price: 299, category: 'Main', stock: 30 },
        { _id: '3', name: 'Chocolate Brownie', description: 'Rich chocolate brownie', price: 199, category: 'Dessert', stock: 15 },
        { _id: '4', name: 'Caesar Salad', description: 'Fresh romaine lettuce with dressing', price: 249, category: 'Starters', stock: 20 }
      ];
      return fallbackItems.find(item => item._id === id) || fallbackItems[0];
    }
  },

  // Create item
  createItem: async (itemData) => {
    try {
      const response = await api.post('/items', itemData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create item' };
    }
  },

  // Update item
  updateItem: async (id, itemData) => {
    try {
      const response = await api.put(`/items/${id}`, itemData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update item' };
    }
  },

  // Delete item (soft by default). Pass second arg `force=true` to permanently delete.
  deleteItem: async (id, force = false) => {
    try {
      const url = `/items/${id}` + (force ? '?force=true' : '');
      const response = await api.delete(url);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete item' };
    }
  },

  // Update item stock
  updateStock: async (id, stockData) => {
    try {
      const response = await api.put(`/items/${id}/stock`, stockData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update stock' };
    }
  },

  // Get low stock items
  getLowStockItems: async () => {
    try {
      const response = await api.get('/items/alerts/low-stock');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch low stock items' };
    }
  },

  // Get categories
  getCategories: async () => {
    try {
      const response = await api.get('/items/categories');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch categories' };
    }
  },
};

export default itemService;
