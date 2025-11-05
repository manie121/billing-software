import api from './api';

export const customerService = {
  // Get all customers
  getCustomers: async (params = {}) => {
    try {
      const response = await api.get('/customers', { params });
      return response.data;
    } catch (error) {
      // Return fallback data if API fails
      return {
        customers: [
          { _id: '1', name: 'ABC Pvt Ltd', email: 'contact@abc.com', phone: '9876543210' },
          { _id: '2', name: 'XYZ Traders', email: 'info@xyz.com', phone: '9876543211' },
          { _id: '3', name: 'MNO Co', email: 'hello@mno.com', phone: '9876543212' }
        ]
      };
    }
  },

  // Get top customers
  getTopCustomers: async () => {
    try {
      const response = await api.get('/analytics/top-customers');
      return response.data;
    } catch (error) {
      // Return fallback data if API fails
      return [
        { name: "ABC Pvt Ltd", totalAmount: 50000 },
        { name: "XYZ Traders", totalAmount: 35000 },
        { name: "MNO Co", totalAmount: 20000 }
      ];
    }
  },

  // Get single customer
  getCustomer: async (id) => {
    try {
      const response = await api.get(`/customers/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch customer' };
    }
  },

  // Create customer
  createCustomer: async (customerData) => {
    try {
      const response = await api.post('/customers', customerData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create customer' };
    }
  },

  // Update customer
  updateCustomer: async (id, customerData) => {
    try {
      const response = await api.put(`/customers/${id}`, customerData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update customer' };
    }
  },

  // Delete customer
  deleteCustomer: async (id) => {
    try {
      const response = await api.delete(`/customers/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete customer' };
    }
  },
};

export default customerService;
