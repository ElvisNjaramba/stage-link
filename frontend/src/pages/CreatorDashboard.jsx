import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Home,
  ShoppingBag,
  Video,
  Calendar,
  MessageCircle,
  BarChart3,
  User,
  DollarSign,
  Users,
  Ticket,
  Eye,
  MoreVertical,
  Play,
  StopCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// Sample data – replace with real data from API
const stats = [
  {
    title: 'Total Tickets Sold',
    value: '1,234',
    icon: Ticket,
    change: '+12%',
    changeType: 'positive',
  },
  {
    title: 'Revenue',
    value: '$12,345',
    icon: DollarSign,
    change: '+8%',
    changeType: 'positive',
  },
  {
    title: 'Followers',
    value: '5.6k',
    icon: Users,
    change: '+23%',
    changeType: 'positive',
  },
  {
    title: 'Stream Views',
    value: '3.2k',
    icon: Eye,
    change: '-2%',
    changeType: 'negative',
  },
];

const salesData = [
  { day: 'Mon', tickets: 40 },
  { day: 'Tue', tickets: 30 },
  { day: 'Wed', tickets: 45 },
  { day: 'Thu', tickets: 50 },
  { day: 'Fri', tickets: 70 },
  { day: 'Sat', tickets: 90 },
  { day: 'Sun', tickets: 65 },
];

const recentSales = [
  {
    id: 1,
    buyer: 'John Doe',
    event: 'Summer Music Fest',
    tier: 'VIP Pass',
    amount: 79.99,
    date: '2 min ago',
  },
  {
    id: 2,
    buyer: 'Jane Smith',
    event: 'Summer Music Fest',
    tier: 'General Admission',
    amount: 29.99,
    date: '15 min ago',
  },
  {
    id: 3,
    buyer: 'Mike Johnson',
    event: 'Art Workshop',
    tier: 'Early Bird',
    amount: 19.99,
    date: '1 hour ago',
  },
  {
    id: 4,
    buyer: 'Sarah Williams',
    event: 'Tech Conference',
    tier: 'VIP',
    amount: 149.99,
    date: '3 hours ago',
  },
];

const upcomingEvents = [
  {
    id: 1,
    title: 'Summer Music Fest',
    date: 'Jun 15, 2025',
    time: '8:00 PM',
    ticketsSold: 124,
    capacity: 500,
    status: 'published',
  },
  {
    id: 2,
    title: 'Art Workshop',
    date: 'Jun 20, 2025',
    time: '3:00 PM',
    ticketsSold: 45,
    capacity: 100,
    status: 'published',
  },
  {
    id: 3,
    title: 'Tech Conference',
    date: 'Jul 5, 2025',
    time: '9:00 AM',
    ticketsSold: 210,
    capacity: 300,
    status: 'draft',
  },
];

const liveStream = {
  isLive: true,
  title: 'Evening DJ Set',
  viewers: 234,
  startedAt: '1 hour ago',
};

export default function CreatorDashboard() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '#', icon: Home, current: true },
    { name: 'Shop', href: '#', icon: ShoppingBag, current: false },
    { name: 'Live', href: '#', icon: Video, current: false },
    { name: 'Events', href: '#', icon: Calendar, current: false },
    { name: 'Channels', href: '#', icon: MessageCircle, current: false },
    { name: 'Analytics', href: '#', icon: BarChart3, current: false },
    { name: 'Profile', href: '#', icon: User, current: false },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed inset-y-0 left-0 transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 transition duration-200 ease-in-out z-30 w-64 bg-white border-r border-gray-200 lg:static lg:inset-0`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">C</span>
            </div>
            <span className="font-bold text-xl text-gray-900">Creator</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-gray-500 hover:text-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav className="mt-4 px-2 space-y-1">
          {navigation.map((item) => (
            <a
              key={item.name}
              href={item.href}
              className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                item.current
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <item.icon
                className={`mr-3 h-5 w-5 ${
                  item.current
                    ? 'text-indigo-600'
                    : 'text-gray-400 group-hover:text-gray-500'
                }`}
              />
              {item.name}
            </a>
          ))}
        </nav>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex flex-col flex-1">
        {/* Top header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex-1" />
            <div className="flex items-center gap-3">
              <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium">
                <Play className="h-4 w-4" />
                Start Live
              </button>
              <button className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium">
                Create Event
              </button>
              <div className="ml-3 relative">
                <div className="w-8 h-8 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-800 font-semibold">
                  AR
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard content */}
        <main className="p-6">
          <div className="max-w-7xl mx-auto">
            {/* Page title */}
            <h1 className="text-2xl font-semibold text-gray-900 mb-6">Dashboard</h1>

            {/* Stats grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {stats.map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-xl shadow-sm border border-gray-100 p-6"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2 bg-indigo-50 rounded-lg">
                      <stat.icon className="h-6 w-6 text-indigo-600" />
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        stat.changeType === 'positive'
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}
                    >
                      {stat.change}
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-gray-600">{stat.title}</p>
                </div>
              ))}
            </div>

            {/* Two column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Chart and recent sales take 2 columns */}
              <div className="lg:col-span-2 space-y-6">
                {/* Sales Chart */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Ticket Sales (Last 7 Days)
                  </h2>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={salesData}>
                      <XAxis
                        dataKey="day"
                        stroke="#888888"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        stroke="#888888"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value}`}
                      />
                      <Tooltip />
                      <Bar
                        dataKey="tickets"
                        fill="#4f46e5"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Recent Sales */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Recent Sales
                    </h2>
                    <a
                      href="#"
                      className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      View all
                    </a>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead>
                        <tr>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Buyer
                          </th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Event
                          </th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tier
                          </th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Time
                          </th>
                          <th className="relative px-3 py-2">
                            <span className="sr-only">Actions</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {recentSales.map((sale) => (
                          <tr key={sale.id}>
                            <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                              {sale.buyer}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-600">
                              {sale.event}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-600">
                              {sale.tier}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">
                              ${sale.amount}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                              {sale.date}
                            </td>
                            <td className="px-3 py-3 whitespace-nowrap text-right text-sm font-medium">
                              <button className="text-gray-400 hover:text-gray-600">
                                <MoreVertical className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Right column - Live Status and Upcoming Events */}
              <div className="space-y-6">
                {/* Live Stream Status */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Live Stream
                  </h2>
                  {liveStream.isLive ? (
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="flex items-center gap-1.5 bg-red-100 text-red-800 text-xs font-medium px-2.5 py-1 rounded-full">
                          <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                          LIVE
                        </span>
                        <span className="text-sm text-gray-600">
                          {liveStream.viewers} watching
                        </span>
                      </div>
                      <p className="font-medium text-gray-900">{liveStream.title}</p>
                      <p className="text-sm text-gray-500 mb-4">
                        Started {liveStream.startedAt}
                      </p>
                      <div className="flex gap-2">
                        <button className="flex-1 bg-red-600 hover:bg-red-700 text-white px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1">
                          <StopCircle className="h-4 w-4" />
                          End Stream
                        </button>
                        <button className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium">
                          Details
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Video className="h-6 w-6 text-gray-400" />
                      </div>
                      <p className="text-gray-600 mb-4">You're not live right now</p>
                      <button
                        onClick={() => navigate('/studio/live')}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium w-full"
                      >
                        Go Live
                      </button>
                    </div>
                  )}
                </div>

                {/* Upcoming Events */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">
                      Upcoming Events
                    </h2>
                    <a
                      href="#"
                      className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                    >
                      Manage
                    </a>
                  </div>
                  <div className="space-y-4">
                    {upcomingEvents.map((event) => (
                      <div key={event.id} className="border-b last:border-0 pb-4 last:pb-0">
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-medium text-gray-900">{event.title}</h3>
                            <p className="text-sm text-gray-600">
                              {event.date} • {event.time}
                            </p>
                          </div>
                          <span
                            className={`text-xs px-2 py-1 rounded-full ${
                              event.status === 'published'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}
                          >
                            {event.status}
                          </span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-sm">
                          <span className="text-gray-600">
                            Tickets: {event.ticketsSold}/{event.capacity}
                          </span>
                          <button className="text-indigo-600 hover:text-indigo-700 text-sm font-medium">
                            Edit
                          </button>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                          <div
                            className="bg-indigo-600 h-1.5 rounded-full"
                            style={{
                              width: `${(event.ticketsSold / event.capacity) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}