import React, { useState } from 'react';
import {
  Calendar,
  Download,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Ticket,
  Eye,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';


// Sample data – replace with API calls
const kpiData = [
  {
    title: 'Total Revenue',
    value: '$24,567',
    change: '+15.3%',
    trend: 'up',
    icon: DollarSign,
  },
  {
    title: 'Tickets Sold',
    value: '3,456',
    change: '+12.1%',
    trend: 'up',
    icon: Ticket,
  },
  {
    title: 'Avg. Ticket Price',
    value: '$45.20',
    change: '-2.5%',
    trend: 'down',
    icon: Ticket,
  },
  {
    title: 'Conversion Rate',
    value: '8.4%',
    change: '+2.1%',
    trend: 'up',
    icon: TrendingUp,
  },
];

const dailySales = [
  { date: '2025-05-01', tickets: 120, revenue: 3600 },
  { date: '2025-05-02', tickets: 135, revenue: 4050 },
  { date: '2025-05-03', tickets: 150, revenue: 4500 },
  { date: '2025-05-04', tickets: 110, revenue: 3300 },
  { date: '2025-05-05', tickets: 180, revenue: 5400 },
  { date: '2025-05-06', tickets: 200, revenue: 6000 },
  { date: '2025-05-07', tickets: 170, revenue: 5100 },
  { date: '2025-05-08', tickets: 190, revenue: 5700 },
  { date: '2025-05-09', tickets: 210, revenue: 6300 },
  { date: '2025-05-10', tickets: 230, revenue: 6900 },
  { date: '2025-05-11', tickets: 220, revenue: 6600 },
  { date: '2025-05-12', tickets: 240, revenue: 7200 },
  { date: '2025-05-13', tickets: 260, revenue: 7800 },
  { date: '2025-05-14', tickets: 250, revenue: 7500 },
];

const salesByEvent = [
  { name: 'Summer Music Fest', tickets: 1245, revenue: 37250 },
  { name: 'Art Workshop', tickets: 456, revenue: 6840 },
  { name: 'Tech Conference', tickets: 987, revenue: 49350 },
  { name: 'Fashion Week', tickets: 768, revenue: 34560 },
];

const trafficSources = [
  { name: 'Direct', value: 35 },
  { name: 'Social Media', value: 28 },
  { name: 'Email', value: 18 },
  { name: 'Referral', value: 12 },
  { name: 'Other', value: 7 },
];

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const topEvents = [
  {
    id: 1,
    name: 'Summer Music Fest',
    ticketsSold: 1245,
    revenue: 37250,
    conversion: 12.4,
  },
  {
    id: 2,
    name: 'Tech Conference',
    ticketsSold: 987,
    revenue: 49350,
    conversion: 9.8,
  },
  {
    id: 3,
    name: 'Fashion Week',
    ticketsSold: 768,
    revenue: 34560,
    conversion: 7.2,
  },
  {
    id: 4,
    name: 'Art Workshop',
    ticketsSold: 456,
    revenue: 6840,
    conversion: 5.6,
  },
];

export default function Analytics() {
  const [dateRange, setDateRange] = useState('last30days');

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex flex-1">
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header with title and date range */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
              <h1 className="text-2xl font-semibold text-gray-900 mb-4 sm:mb-0">
                Analytics
              </h1>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <select
                    value={dateRange}
                    onChange={(e) => setDateRange(e.target.value)}
                    className="appearance-none bg-white border border-gray-300 rounded-lg pl-4 pr-10 py-2 text-sm focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="today">Today</option>
                    <option value="yesterday">Yesterday</option>
                    <option value="last7days">Last 7 days</option>
                    <option value="last30days">Last 30 days</option>
                    <option value="thisMonth">This month</option>
                    <option value="lastMonth">Last month</option>
                    <option value="custom">Custom range</option>
                  </select>
                  <Calendar className="absolute right-3 top-2.5 h-4 w-4 text-gray-400 pointer-events-none" />
                </div>
                <button className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Export
                </button>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {kpiData.map((kpi, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2 bg-indigo-50 rounded-lg">
                      <kpi.icon className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div
                      className={`flex items-center text-sm font-medium ${
                        kpi.trend === 'up' ? 'text-green-600' : 'text-red-600'
                      }`}
                    >
                      {kpi.trend === 'up' ? (
                        <ArrowUp className="h-3 w-3 mr-1" />
                      ) : (
                        <ArrowDown className="h-3 w-3 mr-1" />
                      )}
                      {kpi.change}
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
                  <p className="text-sm text-gray-600">{kpi.title}</p>
                </div>
              ))}
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Daily Sales Line Chart */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Daily Sales
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dailySales}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="date"
                      stroke="#6b7280"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(date) =>
                        new Date(date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })
                      }
                    />
                    <YAxis
                      yAxisId="left"
                      stroke="#6b7280"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke="#6b7280"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="tickets"
                      stroke="#4f46e5"
                      name="Tickets Sold"
                      strokeWidth={2}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="revenue"
                      stroke="#10b981"
                      name="Revenue ($)"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Sales by Event Bar Chart */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Sales by Event
                </h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={salesByEvent}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="name"
                      stroke="#6b7280"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      stroke="#6b7280"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke="#6b7280"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip />
                    <Legend />
                    <Bar
                      yAxisId="left"
                      dataKey="tickets"
                      fill="#4f46e5"
                      name="Tickets Sold"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      yAxisId="right"
                      dataKey="revenue"
                      fill="#10b981"
                      name="Revenue ($)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Second Row: Traffic Sources Pie Chart and Top Events Table */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
              {/* Traffic Sources Pie */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Traffic Sources
                </h2>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie
                      data={trafficSources}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      fill="#8884d8"
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(0)}%`
                      }
                    >
                      {trafficSources.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Top Events Table - spans 2 columns */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Top Performing Events
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead>
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Event
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Tickets Sold
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Revenue
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Conversion Rate
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {topEvents.map((event) => (
                        <tr key={event.id}>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                            {event.name}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                            {event.ticketsSold.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                            ${event.revenue.toLocaleString()}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">
                            {event.conversion}%
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-right text-sm">
                            <button className="text-indigo-600 hover:text-indigo-700 font-medium">
                              View Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Additional Metrics: maybe a small summary or additional charts */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Performance Insights
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">Best selling day</p>
                  <p className="text-xl font-semibold text-gray-900">Saturday</p>
                  <p className="text-xs text-green-600 mt-1">+25% vs avg</p>
                </div>
                <div className="border rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">Most popular tier</p>
                  <p className="text-xl font-semibold text-gray-900">General Admission</p>
                  <p className="text-xs text-gray-500 mt-1">68% of sales</p>
                </div>
                <div className="border rounded-lg p-4">
                  <p className="text-sm text-gray-500 mb-1">Repeat buyers</p>
                  <p className="text-xl font-semibold text-gray-900">34%</p>
                  <p className="text-xs text-green-600 mt-1">+5% from last month</p>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}