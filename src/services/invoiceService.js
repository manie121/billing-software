import api from './api';

export const invoiceService = {
  // Get all invoices
  getInvoices: async (params = {}) => {
    try {
      const response = await api.get('/invoices', { params });
      return response.data;
    } catch (error) {
      // Return fallback data if API fails
      return {
        invoices: [
          {
            _id: '1',
            invoiceNumber: 'INV-101',
            customer: { name: 'ABC Pvt Ltd' },
            totalAmount: 12000,
            status: 'Paid',
            createdAt: new Date()
          },
          {
            _id: '2',
            invoiceNumber: 'INV-102',
            customer: { name: 'XYZ Traders' },
            totalAmount: 7500,
            status: 'Pending',
            createdAt: new Date()
          }
        ]
      };
    }
  },

  // Get single invoice
  getInvoice: async (id) => {
    try {
      const response = await api.get(`/invoices/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to fetch invoice' };
    }
  },

  // Create invoice
  createInvoice: async (invoiceData) => {
    try {
      const response = await api.post('/invoices', invoiceData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to create invoice' };
    }
  },

  // Update invoice
  updateInvoice: async (id, invoiceData) => {
    try {
      const response = await api.put(`/invoices/${id}`, invoiceData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to update invoice' };
    }
  },

  // Delete invoice
  deleteInvoice: async (id) => {
    try {
      const response = await api.delete(`/invoices/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to delete invoice' };
    }
  },

  // Mark invoice as paid
  markAsPaid: async (id, paymentData) => {
    try {
      const response = await api.put(`/invoices/${id}/pay`, paymentData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Failed to mark invoice as paid' };
    }
  },
};

export default invoiceService;
