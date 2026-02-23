import React, { useState } from 'react';
import {
  User,
  Mail,
  Calendar,
  Users,
  Ticket,
  Settings,
  Heart,
  LogOut,
  Edit2,
  Camera,
  ChevronRight,
  QrCode,
  Download,
} from 'lucide-react';


// Sample data – replace with API calls
const user = {
  id: 1,
  name: 'John Doe',
  email: 'john.doe@example.com',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
  joinDate: 'January 2024',
  followingCount: 24,
  ticketsPurchased: 8,
};

const followedCreators = [
  {
    id: 1,
    name: 'Alex Rivera',
    handle: '@alexriviera',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop',
    category: 'Music',
  },
  {
    id: 2,
    name: 'Sophie Chen',
    handle: '@sophiechen',
    avatar: 'https://images.unsplash.com/photo-1494790108777-629128b8b3f4?w=150&h=150&fit=crop',
    category: 'Art',
  },
  {
    id: 3,
    name: 'Marcus Lee',
    handle: '@marcuslee',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
    category: 'Tech',
  },
  {
    id: 4,
    name: 'Elena Rossi',
    handle: '@elenarossi',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop',
    category: 'Fashion',
  },
];

const purchasedTickets = [
  {
    id: 1,
    eventName: 'Summer Music Fest',
    eventDate: 'Jun 15, 2025',
    venue: 'Sunset Beach, Miami, FL',
    ticketTier: 'VIP Pass',
    price: 79.99,
    orderDate: 'May 10, 2025',
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&h=200&fit=crop',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=event-1-ticket-123',
  },
  {
    id: 2,
    eventName: 'Digital Art Workshop',
    eventDate: 'Jun 20, 2025',
    venue: 'Online',
    ticketTier: 'Standard',
    price: 15.00,
    orderDate: 'May 12, 2025',
    image: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=400&h=200&fit=crop',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=event-2-ticket-456',
  },
  {
    id: 3,
    eventName: 'Tech Conference 2025',
    eventDate: 'Jul 5, 2025',
    venue: 'Convention Center, San Francisco, CA',
    ticketTier: 'Early Bird',
    price: 49.99,
    orderDate: 'May 15, 2025',
    image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400&h=200&fit=crop',
    qrCode: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=event-3-ticket-789',
  },
];

export default function UserProfile() {
  const [activeTab, setActiveTab] = useState('following');
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: user.name,
    email: user.email,
    avatar: user.avatar,
  });

  const tabs = [
    { id: 'following', label: 'Following', icon: Users },
    { id: 'tickets', label: 'My Tickets', icon: Ticket },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleUnfollow = (creatorId) => {
    // In real app, call API
    console.log('Unfollow', creatorId);
  };

  const handleViewTicket = (ticketId) => {
    // Open ticket details or download
    console.log('View ticket', ticketId);
  };

  const handleDownloadTicket = (ticketId) => {
    // Download ticket as PDF or image
    console.log('Download ticket', ticketId);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    // Save profile changes
    setIsEditing(false);
  };

  const handleAvatarChange = (e) => {
    // Handle avatar upload
    console.log('Avatar upload', e.target.files[0]);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className="flex-1 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Profile Header */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <img
                    src={profileData.avatar}
                    alt={profileData.name}
                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-sm"
                  />
                  {isEditing && (
                    <label
                      htmlFor="avatar-upload"
                      className="absolute bottom-0 right-0 bg-indigo-600 text-white p-1.5 rounded-full cursor-pointer hover:bg-indigo-700"
                    >
                      <Camera className="h-4 w-4" />
                      <input
                        type="file"
                        id="avatar-upload"
                        accept="image/*"
                        className="hidden"
                        onChange={handleAvatarChange}
                      />
                    </label>
                  )}
                </div>
                <div>
                  {isEditing ? (
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      className="text-2xl font-bold text-gray-900 border border-gray-300 rounded-lg px-3 py-1 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  ) : (
                    <h1 className="text-2xl font-bold text-gray-900">{profileData.name}</h1>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Mail className="h-4 w-4 text-indigo-600" />
                      {profileData.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-indigo-600" />
                      Joined {user.joinDate}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-4 md:mt-0">
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium"
                  >
                    <Edit2 className="h-4 w-4" />
                    Edit Profile
                  </button>
                )}
                <button className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium">
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-gray-200">
              <div>
                <p className="text-2xl font-bold text-gray-900">{user.followingCount}</p>
                <p className="text-sm text-gray-600">Following</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{user.ticketsPurchased}</p>
                <p className="text-sm text-gray-600">Tickets Purchased</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">0</p>
                <p className="text-sm text-gray-600">Events Attended</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">$0</p>
                <p className="text-sm text-gray-600">Total Spent</p>
              </div>
            </div>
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
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            {/* Following Tab */}
            {activeTab === 'following' && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Creators You Follow</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {followedCreators.map((creator) => (
                    <div key={creator.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={creator.avatar}
                            alt={creator.name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                          <div>
                            <h3 className="font-semibold text-gray-900">{creator.name}</h3>
                            <p className="text-sm text-gray-600">{creator.handle}</p>
                            <p className="text-xs text-indigo-600 mt-1">{creator.category}</p>
                          </div>
                        </div>
                        <button
                          onClick={() => handleUnfollow(creator.id)}
                          className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-sm font-medium"
                        >
                          Unfollow
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {followedCreators.length === 0 && (
                  <p className="text-gray-500 text-center py-8">You're not following any creators yet.</p>
                )}
              </div>
            )}

            {/* Tickets Tab */}
            {activeTab === 'tickets' && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Your Tickets</h2>
                <div className="space-y-4">
                  {purchasedTickets.map((ticket) => (
                    <div key={ticket.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition">
                      <div className="flex flex-col sm:flex-row gap-4">
                        <img
                          src={ticket.image}
                          alt={ticket.eventName}
                          className="w-full sm:w-32 h-24 object-cover rounded-lg"
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{ticket.eventName}</h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2 text-sm text-gray-600">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4 text-indigo-600" />
                              {ticket.eventDate}
                            </span>
                            <span className="flex items-center gap-1">
                              <Ticket className="h-4 w-4 text-indigo-600" />
                              {ticket.ticketTier}
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="font-medium">${ticket.price}</span>
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="text-gray-500">Ordered: {ticket.orderDate}</span>
                            </span>
                          </div>
                        </div>
                        <div className="flex sm:flex-col gap-2 justify-end">
                          <button
                            onClick={() => handleViewTicket(ticket.id)}
                            className="border border-indigo-600 text-indigo-600 hover:bg-indigo-50 px-3 py-1 rounded-lg text-sm font-medium flex items-center justify-center gap-1"
                          >
                            <QrCode className="h-4 w-4" />
                            View
                          </button>
                          <button
                            onClick={() => handleDownloadTicket(ticket.id)}
                            className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-3 py-1 rounded-lg text-sm font-medium flex items-center justify-center gap-1"
                          >
                            <Download className="h-4 w-4" />
                            Download
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {purchasedTickets.length === 0 && (
                    <p className="text-gray-500 text-center py-8">You haven't purchased any tickets yet.</p>
                  )}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile Settings</h2>
                <form onSubmit={handleSaveProfile} className="max-w-lg space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
                    <input
                      type="text"
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      value={profileData.email}
                      onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Change Password</label>
                    <input
                      type="password"
                      placeholder="New password (leave blank to keep current)"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                  <div className="pt-4">
                    <button
                      type="submit"
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-medium"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="ml-3 border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-2 rounded-lg font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}