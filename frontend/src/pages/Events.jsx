import React, { useState } from 'react';
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Plus,
  Edit,
  Trash2,
  Copy,
  Eye,
  X,
  DollarSign,
  Image as ImageIcon,
  Link,
  Globe,
  Lock,
} from 'lucide-react';


// Sample events data
const initialEvents = [
  {
    id: 1,
    title: 'Summer Music Fest',
    description: 'The biggest summer party with top DJs.',
    date: '2025-06-15',
    time: '20:00',
    location: 'Sunset Beach, Miami, FL',
    type: 'offline',
    status: 'published',
    ticketsSold: 124,
    capacity: 500,
    ticketTiers: [
      { name: 'General Admission', price: 29.99, quantity: 300, sold: 80 },
      { name: 'VIP', price: 79.99, quantity: 100, sold: 34 },
      { name: 'Early Bird', price: 19.99, quantity: 100, sold: 10 },
    ],
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&h=200&fit=crop',
  },
  {
    id: 2,
    title: 'Digital Art Workshop',
    description: 'Learn digital painting from experts.',
    date: '2025-06-20',
    time: '15:00',
    location: 'Online (Zoom link provided after purchase)',
    type: 'online',
    status: 'published',
    ticketsSold: 45,
    capacity: 100,
    ticketTiers: [
      { name: 'Standard', price: 15.00, quantity: 100, sold: 45 },
    ],
    image: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=400&h=200&fit=crop',
    streamLink: 'https://zoom.us/j/123456789',
  },
  {
    id: 3,
    title: 'Tech Conference 2025',
    description: 'Latest in tech and innovation.',
    date: '2025-07-05',
    time: '09:00',
    location: 'Convention Center, San Francisco, CA',
    type: 'offline',
    status: 'draft',
    ticketsSold: 0,
    capacity: 300,
    ticketTiers: [
      { name: 'Early Bird', price: 49.99, quantity: 100, sold: 0 },
      { name: 'Regular', price: 99.99, quantity: 200, sold: 0 },
    ],
    image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400&h=200&fit=crop',
  },
  {
    id: 4,
    title: 'Fashion Week Preview',
    description: 'Exclusive preview of upcoming collections.',
    date: '2025-05-10',
    time: '18:30',
    location: 'Fashion District, New York, NY',
    type: 'offline',
    status: 'ended',
    ticketsSold: 210,
    capacity: 250,
    ticketTiers: [
      { name: 'General', price: 45.00, quantity: 250, sold: 210 },
    ],
    image: 'https://images.unsplash.com/photo-1515378798138-4f9e9c3a9e3a?w=400&h=200&fit=crop',
  },
];

export default function CreatorEvents() {
  const [events, setEvents] = useState(initialEvents);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [filter, setFilter] = useState('all'); // all, upcoming, past, drafts
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '',
    time: '',
    location: '',
    type: 'offline',
    status: 'draft',
    capacity: '',
    image: '',
    streamLink: '',
    ticketTiers: [{ name: '', price: '', quantity: '' }],
  });

  // Handlers
  const openCreateModal = () => {
    setEditingEvent(null);
    setFormData({
      title: '',
      description: '',
      date: '',
      time: '',
      location: '',
      type: 'offline',
      status: 'draft',
      capacity: '',
      image: '',
      streamLink: '',
      ticketTiers: [{ name: '', price: '', quantity: '' }],
    });
    setShowModal(true);
  };

  const openEditModal = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time,
      location: event.location,
      type: event.type,
      status: event.status,
      capacity: event.capacity,
      image: event.image,
      streamLink: event.streamLink || '',
      ticketTiers: event.ticketTiers.map(tier => ({
        name: tier.name,
        price: tier.price,
        quantity: tier.quantity,
      })),
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      setEvents(events.filter(e => e.id !== id));
    }
  };

  const handleDuplicate = (event) => {
    const newEvent = {
      ...event,
      id: Date.now(),
      title: `${event.title} (Copy)`,
      status: 'draft',
      ticketsSold: 0,
    };
    setEvents([...events, newEvent]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validate
    if (!formData.title || !formData.date || !formData.time) {
      alert('Please fill required fields');
      return;
    }

    const newEvent = {
      id: editingEvent ? editingEvent.id : Date.now(),
      ...formData,
      ticketsSold: editingEvent ? editingEvent.ticketsSold : 0,
      capacity: parseInt(formData.capacity) || 0,
      ticketTiers: formData.ticketTiers.map(tier => ({
        ...tier,
        price: parseFloat(tier.price) || 0,
        quantity: parseInt(tier.quantity) || 0,
        sold: editingEvent
          ? editingEvent.ticketTiers.find(t => t.name === tier.name)?.sold || 0
          : 0,
      })),
    };

    if (editingEvent) {
      setEvents(events.map(e => e.id === editingEvent.id ? newEvent : e));
    } else {
      setEvents([...events, newEvent]);
    }
    setShowModal(false);
  };

  const handleAddTier = () => {
    setFormData({
      ...formData,
      ticketTiers: [...formData.ticketTiers, { name: '', price: '', quantity: '' }],
    });
  };

  const handleRemoveTier = (index) => {
    const tiers = [...formData.ticketTiers];
    tiers.splice(index, 1);
    setFormData({ ...formData, ticketTiers: tiers });
  };

  const handleTierChange = (index, field, value) => {
    const tiers = [...formData.ticketTiers];
    tiers[index][field] = value;
    setFormData({ ...formData, ticketTiers: tiers });
  };

  const filteredEvents = events.filter(event => {
    const today = new Date().toISOString().split('T')[0];
    if (filter === 'upcoming') return event.date >= today && event.status !== 'ended';
    if (filter === 'past') return event.date < today || event.status === 'ended';
    if (filter === 'drafts') return event.status === 'draft';
    return true;
  });

  const getStatusBadge = (status) => {
    const classes = {
      published: 'bg-green-100 text-green-800',
      draft: 'bg-yellow-100 text-yellow-800',
      ended: 'bg-gray-100 text-gray-800',
    };
    return (
      <span className={`px-2 py-1 text-xs rounded-full ${classes[status] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">

      <div className="flex flex-1">
 
        <main className="flex-1 p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
              <h1 className="text-2xl font-semibold text-gray-900 mb-4 sm:mb-0">
                Events
              </h1>
              <button
                onClick={openCreateModal}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium"
              >
                <Plus className="h-4 w-4" />
                Create Event
              </button>
            </div>

            {/* Filter tabs */}
            <div className="border-b border-gray-200 mb-6">
              <nav className="flex -mb-px space-x-8">
                {[
                  { id: 'all', label: 'All Events' },
                  { id: 'upcoming', label: 'Upcoming' },
                  { id: 'past', label: 'Past' },
                  { id: 'drafts', label: 'Drafts' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFilter(tab.id)}
                    className={`
                      py-4 px-1 border-b-2 font-medium text-sm
                      ${filter === tab.id
                        ? 'border-indigo-600 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Events Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Event
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date & Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tickets Sold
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
                    {filteredEvents.map((event) => (
                      <tr key={event.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="h-10 w-10 flex-shrink-0">
                              <img
                                className="h-10 w-10 rounded-lg object-cover"
                                src={event.image}
                                alt=""
                              />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {event.title}
                              </div>
                              <div className="text-sm text-gray-500">
                                {event.ticketTiers.length} tier(s)
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{event.date}</div>
                          <div className="text-sm text-gray-500">{event.time}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900 flex items-center">
                            {event.type === 'online' ? (
                              <Globe className="h-4 w-4 mr-1 text-indigo-500" />
                            ) : (
                              <MapPin className="h-4 w-4 mr-1 text-indigo-500" />
                            )}
                            <span className="truncate max-w-xs">
                              {event.type === 'online' ? 'Online' : event.location}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {event.ticketsSold} / {event.capacity}
                          </div>
                          <div className="w-24 bg-gray-200 rounded-full h-1.5 mt-1">
                            <div
                              className="bg-indigo-600 h-1.5 rounded-full"
                              style={{ width: `${(event.ticketsSold / event.capacity) * 100}%` }}
                            ></div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(event.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => window.open(`/event/${event.id}`, '_blank')}
                              className="text-gray-400 hover:text-indigo-600"
                              title="View public page"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => openEditModal(event)}
                              className="text-gray-400 hover:text-indigo-600"
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDuplicate(event)}
                              className="text-gray-400 hover:text-indigo-600"
                              title="Duplicate"
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(event.id)}
                              className="text-gray-400 hover:text-red-600"
                              title="Delete"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Create/Edit Event Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {editingEvent ? 'Edit Event' : 'Create New Event'}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="text-gray-400 hover:text-gray-500"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Basic Info */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Title *</label>
                      <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Description</label>
                      <textarea
                        rows="3"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Date *</label>
                        <input
                          type="date"
                          required
                          value={formData.date}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Time *</label>
                        <input
                          type="time"
                          required
                          value={formData.time}
                          onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                          className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Event Type</label>
                      <div className="mt-1 flex gap-4">
                        <label className="inline-flex items-center">
                          <input
                            type="radio"
                            value="offline"
                            checked={formData.type === 'offline'}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">Offline (Physical)</span>
                        </label>
                        <label className="inline-flex items-center">
                          <input
                            type="radio"
                            value="online"
                            checked={formData.type === 'online'}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                            className="h-4 w-4 text-indigo-600 border-gray-300 focus:ring-indigo-500"
                          />
                          <span className="ml-2 text-sm text-gray-700">Online</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        {formData.type === 'online' ? 'Online Meeting Link' : 'Location'}
                      </label>
                      {formData.type === 'online' ? (
                        <div className="mt-1 relative">
                          <Link className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                          <input
                            type="url"
                            value={formData.streamLink}
                            onChange={(e) => setFormData({ ...formData, streamLink: e.target.value })}
                            placeholder="https://zoom.us/j/..."
                            className="pl-10 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                          />
                        </div>
                      ) : (
                        <input
                          type="text"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          placeholder="Venue address"
                          className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Cover Image URL</label>
                      <div className="mt-1 relative">
                        <ImageIcon className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <input
                          type="url"
                          value={formData.image}
                          onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                          placeholder="https://example.com/image.jpg"
                          className="pl-10 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Total Capacity</label>
                      <input
                        type="number"
                        min="1"
                        value={formData.capacity}
                        onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </div>

                    {/* Ticket Tiers */}
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="block text-sm font-medium text-gray-700">Ticket Tiers</label>
                        <button
                          type="button"
                          onClick={handleAddTier}
                          className="text-sm text-indigo-600 hover:text-indigo-700 font-medium"
                        >
                          + Add Tier
                        </button>
                      </div>
                      {formData.ticketTiers.map((tier, index) => (
                        <div key={index} className="mt-2 flex items-start gap-2 border border-gray-200 rounded-lg p-3">
                          <div className="flex-1 grid grid-cols-3 gap-2">
                            <input
                              type="text"
                              placeholder="Tier name"
                              value={tier.name}
                              onChange={(e) => handleTierChange(index, 'name', e.target.value)}
                              className="block w-full border border-gray-300 rounded px-2 py-1 text-sm"
                              required
                            />
                            <input
                              type="number"
                              placeholder="Price"
                              min="0"
                              step="0.01"
                              value={tier.price}
                              onChange={(e) => handleTierChange(index, 'price', e.target.value)}
                              className="block w-full border border-gray-300 rounded px-2 py-1 text-sm"
                              required
                            />
                            <input
                              type="number"
                              placeholder="Quantity"
                              min="0"
                              value={tier.quantity}
                              onChange={(e) => handleTierChange(index, 'quantity', e.target.value)}
                              className="block w-full border border-gray-300 rounded px-2 py-1 text-sm"
                              required
                            />
                          </div>
                          {formData.ticketTiers.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveTier(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm"
                  >
                    {editingEvent ? 'Save Changes' : 'Create Event'}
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