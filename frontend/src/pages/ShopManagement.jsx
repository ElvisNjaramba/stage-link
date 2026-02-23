import React, { useState } from 'react';
import {
  Package,
  ShoppingCart,
  AlertTriangle,
  Plus,
  Edit,
  Trash2,
  Eye,
  MoreVertical,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
} from 'lucide-react';

// Sample data – replace with API calls
const initialProducts = [
  {
    id: 1,
    name: 'Summer Music Fest T-Shirt',
    price: 24.99,
    stock: 45,
    threshold: 10,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100&h=100&fit=crop',
  },
  {
    id: 2,
    name: 'Limited Edition Hoodie',
    price: 49.99,
    stock: 12,
    threshold: 5,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=100&h=100&fit=crop',
  },
  {
    id: 3,
    name: 'Poster (Signed)',
    price: 15.99,
    stock: 3,
    threshold: 5,
    status: 'active',
    image: 'https://images.unsplash.com/photo-1580902314887-6eb6c2f7b1b3?w=100&h=100&fit=crop',
  },
  {
    id: 4,
    name: 'Vinyl Record',
    price: 29.99,
    stock: 0,
    threshold: 5,
    status: 'inactive',
    image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?w=100&h=100&fit=crop',
  },
];

const initialOrders = [
  {
    id: 'ORD-001',
    customer: 'John Doe',
    items: [
      { name: 'Summer Music Fest T-Shirt', quantity: 2, price: 24.99 },
    ],
    total: 49.98,
    status: 'delivered',
    date: '2025-05-10',
  },
  {
    id: 'ORD-002',
    customer: 'Jane Smith',
    items: [
      { name: 'Limited Edition Hoodie', quantity: 1, price: 49.99 },
      { name: 'Poster (Signed)', quantity: 1, price: 15.99 },
    ],
    total: 65.98,
    status: 'shipped',
    date: '2025-05-12',
  },
  {
    id: 'ORD-003',
    customer: 'Mike Johnson',
    items: [
      { name: 'Vinyl Record', quantity: 1, price: 29.99 },
    ],
    total: 29.99,
    status: 'pending',
    date: '2025-05-14',
  },
  {
    id: 'ORD-004',
    customer: 'Sarah Williams',
    items: [
      { name: 'Summer Music Fest T-Shirt', quantity: 1, price: 24.99 },
    ],
    total: 24.99,
    status: 'cancelled',
    date: '2025-05-09',
  },
];

const getStatusIcon = (status) => {
  switch (status) {
    case 'delivered':
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    case 'shipped':
      return <Truck className="h-4 w-4 text-blue-500" />;
    case 'pending':
      return <Clock className="h-4 w-4 text-yellow-500" />;
    case 'cancelled':
      return <XCircle className="h-4 w-4 text-red-500" />;
    default:
      return null;
  }
};

const getStatusBadge = (status) => {
  const classes = {
    delivered: 'bg-green-100 text-green-800',
    shipped: 'bg-blue-100 text-blue-800',
    pending: 'bg-yellow-100 text-yellow-800',
    cancelled: 'bg-red-100 text-red-800',
  };
  return (
    <span className={`px-2 py-1 text-xs rounded-full flex items-center gap-1 w-fit ${classes[status]}`}>
      {getStatusIcon(status)}
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default function ShopManagement() {
  const [activeTab, setActiveTab] = useState('products');
  const [products, setProducts] = useState(initialProducts);
  const [orders, setOrders] = useState(initialOrders);

  const tabs = [
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'inventory', label: 'Inventory', icon: AlertTriangle },
  ];

  // Handlers (placeholder – connect to your backend)
  const handleAddProduct = () => {
    console.log('Add product');
  };

  const handleEditProduct = (id) => {
    console.log('Edit product', id);
  };

  const handleDeleteProduct = (id) => {
    console.log('Delete product', id);
    setProducts(products.filter(p => p.id !== id));
  };

  const handleViewOrder = (id) => {
    console.log('View order', id);
  };

  const handleUpdateOrderStatus = (id, newStatus) => {
    console.log('Update order status', id, newStatus);
    setOrders(orders.map(order =>
      order.id === id ? { ...order, status: newStatus } : order
    ));
  };

  const handleRestock = (productId) => {
    console.log('Restock', productId);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex flex-1">
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
              <h1 className="text-2xl font-semibold text-gray-900 mb-4 sm:mb-0">
                Shop Management
              </h1>
              {activeTab === 'products' && (
                <button
                  onClick={handleAddProduct}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium"
                >
                  <Plus className="h-4 w-4" />
                  Add Product
                </button>
              )}
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
              <nav className="flex -mb-px space-x-8">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm
                      ${activeTab === tab.id
                        ? 'border-indigo-600 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    <tab.icon className="h-5 w-5" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Panels */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
              {/* Products Panel */}
              {activeTab === 'products' && (
                <div className="p-6">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead>
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Product
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Price
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Stock
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {products.map((product) => (
                          <tr key={product.id}>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <div className="flex items-center gap-3">
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="w-10 h-10 rounded-lg object-cover"
                                />
                                <span className="text-sm font-medium text-gray-900">
                                  {product.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              ${product.price.toFixed(2)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className={`text-sm ${product.stock <= product.threshold ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                                {product.stock} units
                              </span>
                              {product.stock <= product.threshold && (
                                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                                  Low stock
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                product.status === 'active' 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {product.status === 'active' ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleEditProduct(product.id)}
                                  className="text-indigo-600 hover:text-indigo-900"
                                >
                                  <Edit className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(product.id)}
                                  className="text-red-600 hover:text-red-900"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                                <button className="text-gray-400 hover:text-gray-600">
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Orders Panel */}
              {activeTab === 'orders' && (
                <div className="p-6">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead>
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Order ID
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Customer
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Items
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Total
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {orders.map((order) => (
                          <tr key={order.id}>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-indigo-600">
                              #{order.id}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              {order.customer}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                              {order.items.length} item(s)
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              ${order.total.toFixed(2)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap">
                              {getStatusBadge(order.status)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                              {order.date}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  onClick={() => handleViewOrder(order.id)}
                                  className="text-indigo-600 hover:text-indigo-900"
                                >
                                  <Eye className="h-4 w-4" />
                                </button>
                                <select
                                  value={order.status}
                                  onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                                  className="text-xs border border-gray-300 rounded px-2 py-1"
                                >
                                  <option value="pending">Pending</option>
                                  <option value="shipped">Shipped</option>
                                  <option value="delivered">Delivered</option>
                                  <option value="cancelled">Cancelled</option>
                                </select>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Inventory Panel */}
              {activeTab === 'inventory' && (
                <div className="p-6">
                  {/* Low stock alert section */}
                  <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 text-yellow-800">
                      <AlertTriangle className="h-5 w-5" />
                      <h3 className="font-medium">Low Stock Alert</h3>
                    </div>
                    <p className="text-sm text-yellow-700 mt-1">
                      The following products are running low. Consider restocking soon.
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead>
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Product
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Current Stock
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Low Stock Threshold
                          </th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {products.map((product) => {
                          const isLowStock = product.stock <= product.threshold && product.stock > 0;
                          const isOutOfStock = product.stock === 0;
                          return (
                            <tr key={product.id} className={isLowStock || isOutOfStock ? 'bg-red-50' : ''}>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex items-center gap-3">
                                  <img
                                    src={product.image}
                                    alt={product.name}
                                    className="w-10 h-10 rounded-lg object-cover"
                                  />
                                  <span className="text-sm font-medium text-gray-900">
                                    {product.name}
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className={`text-sm font-medium ${
                                  isOutOfStock ? 'text-red-600' : isLowStock ? 'text-orange-600' : 'text-gray-900'
                                }`}>
                                  {product.stock} units
                                </span>
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                                {product.threshold} units
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                {isOutOfStock ? (
                                  <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">
                                    Out of Stock
                                  </span>
                                ) : isLowStock ? (
                                  <span className="px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                                    Low Stock
                                  </span>
                                ) : (
                                  <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">
                                    In Stock
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                                <button
                                  onClick={() => handleRestock(product.id)}
                                  className="text-indigo-600 hover:text-indigo-900"
                                >
                                  Restock
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}