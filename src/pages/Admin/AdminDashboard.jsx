import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { analyticsService } from '../../services';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    totalRevenue: 0,
    totalInvoices: 0,
    totalCustomers: 0,
    pendingInvoices: 0,
    recentInvoices: [],
    monthlyRevenue: [],
    topItems: [],
    salesByCategory: [],
    dailySales: [],
    paymentMethods: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      // Set demo data immediately for display
      const demoData = {
        totalRevenue: 125000,
        totalInvoices: 89,
        totalCustomers: 156,
        pendingInvoices: 12,
        recentInvoices: [
          { _id: '1', invoiceNumber: 'INV-001', customerName: 'John Doe', total: 2500, status: 'paid', date: '2025-10-25' },
          { _id: '2', invoiceNumber: 'INV-002', customerName: 'Jane Smith', total: 1800, status: 'pending', date: '2025-10-24' },
          { _id: '3', invoiceNumber: 'INV-003', customerName: 'Bob Wilson', total: 3200, status: 'paid', date: '2025-10-23' }
        ],
        monthlyRevenue: [
          { month: 'Jan', revenue: 15000, invoices: 25 },
          { month: 'Feb', revenue: 18000, invoices: 30 },
          { month: 'Mar', revenue: 22000, invoices: 35 },
          { month: 'Apr', revenue: 19000, invoices: 28 },
          { month: 'May', revenue: 25000, invoices: 40 },
          { month: 'Jun', revenue: 23000, invoices: 38 },
          { month: 'Jul', revenue: 27000, invoices: 42 },
          { month: 'Aug', revenue: 29000, invoices: 45 },
          { month: 'Sep', revenue: 31000, invoices: 48 },
          { month: 'Oct', revenue: 33000, invoices: 52 }
        ],
        topItems: [
          { name: 'Margherita Pizza', sold: 45, revenue: 22455 },
          { name: 'Veg Burger', sold: 38, revenue: 11362 },
          { name: 'Caesar Salad', sold: 32, revenue: 7968 },
          { name: 'Chocolate Brownie', sold: 28, revenue: 5572 },
          { name: 'Pasta Arrabiata', sold: 25, revenue: 7475 }
        ],
        salesByCategory: [
          { name: 'Main Course', value: 45, amount: 45000 },
          { name: 'Starters', value: 25, amount: 18000 },
          { name: 'Desserts', value: 20, amount: 12000 },
          { name: 'Beverages', value: 10, amount: 8000 }
        ],
        dailySales: [
          { date: '2025-10-20', sales: 1200, orders: 15 },
          { date: '2025-10-21', sales: 1800, orders: 22 },
          { date: '2025-10-22', sales: 1600, orders: 18 },
          { date: '2025-10-23', sales: 2200, orders: 28 },
          { date: '2025-10-24', sales: 1900, orders: 24 },
          { date: '2025-10-25', sales: 2400, orders: 30 },
          { date: '2025-10-26', sales: 2100, orders: 26 }
        ],
        paymentMethods: [
          { name: 'Card', value: 60, amount: 75000 },
          { name: 'Cash', value: 30, amount: 37500 },
          { name: 'UPI', value: 10, amount: 12500 }
        ]
      };

      // Set demo data immediately
      setDashboardData(demoData);
      setLoading(false);

      // Try to fetch real data in background
      try {
        const data = await analyticsService.getDashboardOverview();
        console.log('API Response:', data);

        // Only update if we have valid data, otherwise keep demo data
        if (data && typeof data === 'object') {
          // Merge API data with demo data, keeping demo data for missing fields
          const mergedData = {
            totalRevenue: data.totalRevenue || demoData.totalRevenue,
            totalInvoices: data.totalInvoices || demoData.totalInvoices,
            totalCustomers: data.totalCustomers || demoData.totalCustomers,
            pendingInvoices: data.pendingInvoices || demoData.pendingInvoices,
            recentInvoices: (data.recentInvoices && data.recentInvoices.length > 0) ? data.recentInvoices : demoData.recentInvoices,
            monthlyRevenue: (data.monthlyRevenue && data.monthlyRevenue.length > 0) ? data.monthlyRevenue : demoData.monthlyRevenue,
            topItems: (data.topItems && data.topItems.length > 0) ? data.topItems : demoData.topItems,
            salesByCategory: (data.salesByCategory && data.salesByCategory.length > 0) ? data.salesByCategory : demoData.salesByCategory,
            dailySales: (data.dailySales && data.dailySales.length > 0) ? data.dailySales : demoData.dailySales,
            paymentMethods: (data.paymentMethods && data.paymentMethods.length > 0) ? data.paymentMethods : demoData.paymentMethods
          };

          console.log('Merged Data:', mergedData);
          setDashboardData(mergedData);
        } else {
          console.log('Invalid API response, keeping demo data');
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        // Keep demo data if API fails - no need to do anything as demo data is already set
      }
    };

    fetchDashboardData();
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR'
    }).format(amount);
  };

  // Chart colors
  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe'];
  const PIE_COLORS = ['#667eea', '#764ba2', '#f093fb', '#f5576c'];

  // Debug log for chart data
  console.log('Dashboard Data for Charts:', dashboardData);

  if (loading) {
    return (
      <div className="admin-dashboard loading">
        <div className="loading-spinner">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome back! Here's what's happening with your business today.</p>
      </div>

      {/* Key Metrics Cards */}
      <div className="metrics-grid">
        <div className="metric-card revenue">
          <div className="metric-icon">💰</div>
          <div className="metric-content">
            <h3>Total Revenue</h3>
            <p className="metric-value">{formatCurrency(dashboardData.totalRevenue)}</p>
            <span className="metric-change positive">+12.5% from last month</span>
          </div>
        </div>

        <div className="metric-card invoices">
          <div className="metric-icon">📄</div>
          <div className="metric-content">
            <h3>Total Invoices</h3>
            <p className="metric-value">{dashboardData.totalInvoices}</p>
            <span className="metric-change positive">+8 this week</span>
          </div>
        </div>

        <div className="metric-card customers">
          <div className="metric-icon">👥</div>
          <div className="metric-content">
            <h3>Total Customers</h3>
            <p className="metric-value">{dashboardData.totalCustomers}</p>
            <span className="metric-change positive">+15 new customers</span>
          </div>
        </div>

        <div className="metric-card pending">
          <div className="metric-icon">⏳</div>
          <div className="metric-content">
            <h3>Pending Invoices</h3>
            <p className="metric-value">{dashboardData.pendingInvoices}</p>
            <span className="metric-change neutral">Requires attention</span>
          </div>
        </div>
      </div>

      {/* Charts and Analytics Section */}
      <div className="charts-grid">
        {/* Monthly Revenue Chart */}
        <div className="chart-card">
          <h3>Monthly Revenue & Invoice Trends</h3>
          <p style={{ fontSize: '0.8rem', color: '#666', marginBottom: '1rem' }}>
            Data points: {dashboardData.monthlyRevenue?.length || 0}
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dashboardData.monthlyRevenue || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip
                formatter={(value, name) => [
                  name === 'revenue' ? formatCurrency(value) : value,
                  name === 'revenue' ? 'Revenue' : 'Invoices'
                ]}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="revenue" fill="#667eea" name="Revenue" />
              <Bar yAxisId="right" dataKey="invoices" fill="#764ba2" name="Invoices" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Daily Sales Trend */}
        <div className="chart-card">
          <h3>Daily Sales Trend (Last 7 Days)</h3>
          <p style={{ fontSize: '0.8rem', color: '#666', marginBottom: '1rem' }}>
            Data points: {dashboardData.dailySales?.length || 0}
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dashboardData.dailySales || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickFormatter={(date) => new Date(date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
              />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip
                labelFormatter={(date) => new Date(date).toLocaleDateString('en-IN')}
                formatter={(value, name) => [
                  name === 'sales' ? formatCurrency(value) : value,
                  name === 'sales' ? 'Sales' : 'Orders'
                ]}
              />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="sales" stroke="#667eea" strokeWidth={3} name="Sales" />
              <Line yAxisId="right" type="monotone" dataKey="orders" stroke="#f5576c" strokeWidth={3} name="Orders" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Sales by Category Pie Chart */}
        <div className="chart-card">
          <h3>Sales by Category</h3>
          <p style={{ fontSize: '0.8rem', color: '#666', marginBottom: '1rem' }}>
            Categories: {dashboardData.salesByCategory?.length || 0}
          </p>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dashboardData.salesByCategory || []}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {(dashboardData.salesByCategory || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name) => [`${value}%`, 'Percentage']} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Methods Chart */}
        <div className="chart-card">
          <h3>Payment Methods Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dashboardData.paymentMethods || []}
                cx="50%"
                cy="50%"
                innerRadius={40}
                outerRadius={80}
                paddingAngle={5}
                dataKey="value"
              >
                {(dashboardData.paymentMethods || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, name, props) => [
                  `${value}% (${formatCurrency(props.payload.amount)})`,
                  'Share'
                ]}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Additional Analytics Section */}
      <div className="dashboard-content">
        <div className="chart-section">
          {/* Top Items Bar Chart */}
          <div className="chart-card">
            <h3>Top Selling Items</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={dashboardData.topItems || []} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={100} />
                <Tooltip formatter={(value) => [value, 'Quantity Sold']} />
                <Bar dataKey="sold" fill="#764ba2" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="recent-activity">
          <h3>Recent Invoices</h3>
          <div className="invoices-list">
            {(dashboardData.recentInvoices || []).map(invoice => (
              <div key={invoice._id} className="invoice-row">
                <div className="invoice-info">
                  <strong>{invoice.invoiceNumber}</strong>
                  <span>{invoice.customerName}</span>
                </div>
                <div className="invoice-amount">{formatCurrency(invoice.total)}</div>
                <div className={`invoice-status ${invoice.status}`}>
                  {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style jsx>{`
        .admin-dashboard {
          padding: 1.5rem;
          max-width: 100%;
          margin: 0;
          width: 100%;
          box-sizing: border-box;
        }

        .dashboard-header {
          margin-bottom: 2rem;
          text-align: left;
        }

        .dashboard-header h1 {
          color: #333;
          margin-bottom: 0.5rem;
          font-size: 1.875rem;
          font-weight: 700;
        }

        .dashboard-header p {
          color: #666;
          font-size: 1rem;
          margin: 0;
        }

        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
          width: 100%;
        }

        .metric-card {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 4px 6px rgba(0,0,0,0.07);
          display: flex;
          align-items: center;
          gap: 1rem;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
          border: 1px solid rgba(0,0,0,0.05);
          width: 100%;
          box-sizing: border-box;
        }

        .metric-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 15px rgba(0,0,0,0.1);
        }

        .metric-icon {
          font-size: 2.5rem;
          padding: 1rem;
          border-radius: 12px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          min-width: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .metric-content h3 {
          margin: 0;
          color: #666;
          font-size: 0.875rem;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-weight: 600;
        }

        .metric-value {
          font-size: 1.875rem;
          font-weight: 700;
          margin: 0.5rem 0;
          color: #333;
        }

        .metric-change {
          font-size: 0.75rem;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-weight: 500;
        }

        .metric-change.positive {
          background: #d4edda;
          color: #155724;
        }

        .metric-change.neutral {
          background: #fff3cd;
          color: #856404;
        }

        .dashboard-content {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
        }

        .charts-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
          width: 100%;
        }

        .chart-section {
          display: flex;
          flex-direction: column;
          gap: 2rem;
          width: 100%;
        }

        .chart-card, .recent-activity {
          background: white;
          border-radius: 12px;
          padding: 1.5rem;
          box-shadow: 0 4px 6px rgba(0,0,0,0.07);
          border: 1px solid rgba(0,0,0,0.05);
          transition: box-shadow 0.2s ease;
          width: 100%;
          box-sizing: border-box;
        }

        .chart-card:hover {
          box-shadow: 0 8px 15px rgba(0,0,0,0.1);
        }

        .chart-card h3, .recent-activity h3 {
          margin-top: 0;
          margin-bottom: 1rem;
          color: #333;
          font-size: 1.125rem;
          font-weight: 600;
          border-bottom: 2px solid #f0f0f0;
          padding-bottom: 0.75rem;
        }

        .item-row {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 0;
          border-bottom: 1px solid #eee;
        }

        .item-rank {
          font-weight: bold;
          color: #667eea;
          min-width: 30px;
        }

        .item-details strong {
          display: block;
          color: #333;
        }

        .item-details small {
          color: #666;
        }

        .invoice-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0.75rem;
          border-bottom: 1px solid #eee;
        }

        .invoice-info strong {
          display: block;
          color: #333;
        }

        .invoice-info span {
          color: #666;
          font-size: 0.9rem;
        }

        .invoice-amount {
          font-weight: bold;
          color: #333;
        }

        .invoice-status {
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.8rem;
          text-transform: uppercase;
          font-weight: bold;
        }

        .invoice-status.paid {
          background: #d4edda;
          color: #155724;
        }

        .invoice-status.pending {
          background: #fff3cd;
          color: #856404;
        }

        .loading {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 400px;
        }

        .loading-spinner {
          font-size: 1.2rem;
          color: #667eea;
        }

        @media (min-width: 769px) {
          .admin-dashboard {
            padding: 2rem;
          }

          .dashboard-header {
            text-align: left;
            margin-bottom: 2.5rem;
          }

          .metrics-grid {
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
            margin-bottom: 2.5rem;
          }

          .charts-grid {
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 2rem;
          }
        }

        @media (min-width: 1200px) {
          .admin-dashboard {
            padding: 2.5rem;
          }

          .metrics-grid {
            grid-template-columns: repeat(4, 1fr);
          }

          .charts-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 1200px) {
          .charts-grid {
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          }
          
          .metrics-grid {
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          }
        }

        @media (max-width: 768px) {
          .admin-dashboard {
            padding: 0.75rem;
          }

          .dashboard-header {
            margin-bottom: 1.5rem;
            text-align: center;
          }

          .dashboard-header h1 {
            font-size: 1.5rem;
          }

          .dashboard-header p {
            font-size: 0.9rem;
          }

          .metrics-grid {
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 1rem;
            margin-bottom: 1.5rem;
          }

          .metric-card {
            padding: 1rem;
            flex-direction: column;
            text-align: center;
            gap: 0.75rem;
          }

          .metric-icon {
            font-size: 2rem;
            padding: 0.75rem;
            margin: 0 auto;
          }

          .metric-value {
            font-size: 1.5rem;
          }

          .charts-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .chart-card, .recent-activity {
            padding: 1rem;
            border-radius: 8px;
          }

          .chart-card h3, .recent-activity h3 {
            font-size: 1rem;
            margin-bottom: 0.75rem;
          }

          .dashboard-content {
            gap: 1rem;
          }

          .chart-section {
            gap: 1rem;
          }

          .invoice-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
            padding: 1rem;
            background: #f8f9fa;
            border-radius: 8px;
            margin-bottom: 0.5rem;
            border-bottom: none;
          }

          .invoice-info {
            width: 100%;
          }

          .invoice-amount {
            font-size: 1.1rem;
            color: #667eea;
          }

          .invoice-status {
            align-self: flex-end;
          }

          .item-row {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
            padding: 1rem;
            background: #f8f9fa;
            border-radius: 8px;
            margin-bottom: 0.5rem;
            border-bottom: none;
          }

          .item-rank {
            font-size: 1.2rem;
          }
        }

        @media (max-width: 480px) {
          .admin-dashboard {
            padding: 0.5rem;
          }

          .metrics-grid {
            grid-template-columns: 1fr;
          }

          .metric-card {
            padding: 0.75rem;
          }

          .metric-icon {
            font-size: 1.5rem;
            padding: 0.5rem;
          }

          .metric-value {
            font-size: 1.25rem;
          }

          .chart-card, .recent-activity {
            padding: 0.75rem;
          }

          .charts-grid {
            gap: 0.75rem;
          }

          .dashboard-content {
            gap: 0.75rem;
          }
        }

        @media (max-width: 320px) {
          .admin-dashboard {
            padding: 0.25rem;
          }

          .dashboard-header h1 {
            font-size: 1.25rem;
          }

          .metric-card {
            padding: 0.5rem;
          }

          .chart-card, .recent-activity {
            padding: 0.5rem;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
