import React, { useState } from 'react';
import {
  MessageCircle,
  Users,
  Globe,
  Lock,
  Plus,
  Edit,
  Trash2,
  MoreVertical,
  Search,
  Filter,
  Shield,
  UserPlus,
} from 'lucide-react';


// Sample data – replace with API calls
const initialChannels = [
  {
    id: 1,
    name: 'Music Discussion',
    description: 'Talk about music, events, and releases.',
    memberCount: 1234,
    visibility: 'public',
    createdAt: '2025-01-15',
    lastActive: '2025-05-14',
    status: 'active',
  },
  {
    id: 2,
    name: 'Event Updates',
    description: 'Get latest news on upcoming events.',
    memberCount: 567,
    visibility: 'public',
    createdAt: '2025-02-20',
    lastActive: '2025-05-14',
    status: 'active',
  },
  {
    id: 3,
    name: 'VIP Fan Club',
    description: 'Exclusive content for superfans.',
    memberCount: 2345,
    visibility: 'private',
    createdAt: '2025-03-10',
    lastActive: '2025-05-13',
    status: 'active',
  },
  {
    id: 4,
    name: 'Tech Talks',
    description: 'Discussions about technology and innovation.',
    memberCount: 89,
    visibility: 'public',
    createdAt: '2025-04-05',
    lastActive: '2025-05-12',
    status: 'inactive',
  },
];

export default function ChannelsManagement() {
  const [channels, setChannels] = useState(initialChannels);
  const [showModal, setShowModal] = useState(false);
  const [editingChannel, setEditingChannel] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVisibility, setFilterVisibility] = useState('all');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    visibility: 'public',
  });

  // Handlers
  const openCreateModal = () => {
    setEditingChannel(null);
    setFormData({
      name: '',
      description: '',
      visibility: 'public',
    });
    setShowModal(true);
  };

  const openEditModal = (channel) => {
    setEditingChannel(channel);
    setFormData({
      name: channel.name,
      description: channel.description,
      visibility: channel.visibility,
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this channel? All messages and member data will be lost.')) {
      setChannels(channels.filter(c => c.id !== id));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) {
      alert('Channel name is required');
      return;
    }

    const newChannel = {
      id: editingChannel ? editingChannel.id : Date.now(),
      ...formData,
      memberCount: editingChannel ? editingChannel.memberCount : 0,
      createdAt: editingChannel ? editingChannel.createdAt : new Date().toISOString().split('T')[0],
      lastActive: new Date().toISOString().split('T')[0],
      status: 'active',
    };

    if (editingChannel) {
      setChannels(channels.map(c => c.id === editingChannel.id ? newChannel : c));
    } else {
      setChannels([...channels, newChannel]);
    }
    setShowModal(false);
  };

  const handleManageMembers = (channelId) => {
    console.log('Manage members for channel', channelId);
    // Navigate to member management or open modal
  };

  const handleModerate = (channelId) => {
    console.log('Moderate channel', channelId);
    // Open moderation panel
  };

  // Filter channels
  const filteredChannels = channels.filter(channel => {
    const matchesSearch = channel.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         channel.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterVisibility === 'all' || channel.visibility === filterVisibility;
    return matchesSearch && matchesFilter;
  });

  const getVisibilityIcon = (visibility) => {
    return visibility === 'public' 
      ? <Globe className="h-4 w-4 text-green-600" />
      : <Lock className="h-4 w-4 text-amber-600" />;
  };

  const getStatusBadge = (status) => {
    return status === 'active'
      ? <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Active</span>
      : <span className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">Inactive</span>;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex flex-1">
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
              <h1 className="text-2xl font-semibold text-gray-900 mb-4 sm:mb-0">
                Channels
              </h1>
              <button
                onClick={openCreateModal}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Create Channel
              </button>
            </div>

            {/* Filters and Search */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 mb-6">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search channels..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-gray-400" />
                  <select
                    value={filterVisibility}
                    onChange={(e) => setFilterVisibility(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="all">All Channels</option>
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Channels List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Channel
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Members
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Visibility
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last Active
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredChannels.map((channel) => (
                      <tr key={channel.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-start">
                            <div className="flex-shrink-0">
                              <MessageCircle className="h-10 w-10 text-indigo-600 p-2 bg-indigo-50 rounded-lg" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {channel.name}
                              </div>
                              <div className="text-sm text-gray-500 max-w-xs truncate">
                                {channel.description}
                              </div>
                              <div className="text-xs text-gray-400 mt-1">
                                Created {channel.createdAt}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-900">
                            <Users className="h-4 w-4 mr-1 text-indigo-600" />
                            {channel.memberCount.toLocaleString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center text-sm text-gray-600">
                            {getVisibilityIcon(channel.visibility)}
                            <span className="ml-1 capitalize">{channel.visibility}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {channel.lastActive}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(channel.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleManageMembers(channel.id)}
                              className="text-gray-400 hover:text-indigo-600"
                              title="Manage Members"
                            >
                              <UserPlus className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleModerate(channel.id)}
                              className="text-gray-400 hover:text-indigo-600"
                              title="Moderate"
                            >
                              <Shield className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => openEditModal(channel)}
                              className="text-gray-400 hover:text-indigo-600"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(channel.id)}
                              className="text-gray-400 hover:text-red-600"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              className="text-gray-400 hover:text-gray-600"
                              title="More"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredChannels.length === 0 && (
                <div className="text-center py-12">
                  <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No channels found</h3>
                  <p className="text-gray-600 mb-4">
                    {searchTerm || filterVisibility !== 'all' 
                      ? 'Try adjusting your search or filter'
                      : 'Get started by creating your first channel'}
                  </p>
                  {!searchTerm && filterVisibility === 'all' && (
                    <button
                      onClick={openCreateModal}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg inline-flex items-center gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      Create Channel
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Create/Edit Channel Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    {editingChannel ? 'Edit Channel' : 'Create New Channel'}
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Channel Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="e.g., Music Discussion"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Description
                      </label>
                      <textarea
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="What's this channel about?"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Visibility
                      </label>
                      <div className="flex gap-4">
                        <label className="inline-flex items-center">
                          <input
                            type="radio"
                            value="public"
                            checked={formData.visibility === 'public'}
                            onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                            className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">Public (anyone can join)</span>
                        </label>
                        <label className="inline-flex items-center">
                          <input
                            type="radio"
                            value="private"
                            checked={formData.visibility === 'private'}
                            onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
                            className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">Private (invite only)</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    {editingChannel ? 'Save Changes' : 'Create Channel'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}