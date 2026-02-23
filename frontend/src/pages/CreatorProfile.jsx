import React, { useState } from 'react';
import {
  Users,
  MapPin,
  Calendar,
  Clock,
  DollarSign,
  ShoppingBag,
  MessageCircle,
  Link as LinkIcon,
  Twitter,
  Instagram,
  Globe,
  Heart,
  Share2,
  ChevronRight,
} from 'lucide-react';

// Sample data – replace with API calls
const creator = {
  id: 1,
  name: 'Alex Rivera',
  handle: '@alexriviera',
  avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
  coverImage: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200&h=300&fit=crop',
  bio: 'DJ & music producer. Hosting the biggest summer parties. Check out my new album "Sunset Dreams" out now!',
  location: 'Miami, FL',
  followers: 12345,
  following: 342,
  website: 'https://alexriviera.com',
  social: {
    twitter: 'alexriviera',
    instagram: 'alexriviera',
  },
  categories: ['Music', 'Events'],
};

const upcomingEvents = [
  {
    id: 1,
    title: 'Summer Music Fest',
    date: 'Jun 15, 2025',
    time: '8:00 PM',
    location: 'Sunset Beach, Miami, FL',
    price: 29.99,
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&h=200&fit=crop',
    ticketsAvailable: true,
  },
  {
    id: 2,
    title: 'Sunset Dreams Album Launch',
    date: 'Jul 20, 2025',
    time: '7:00 PM',
    location: 'The Moon Club, Miami, FL',
    price: 39.99,
    image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=200&fit=crop',
    ticketsAvailable: true,
  },
  {
    id: 3,
    title: 'DJ Workshop',
    date: 'Aug 5, 2025',
    time: '3:00 PM',
    location: 'Online',
    price: 15.00,
    image: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=400&h=200&fit=crop',
    ticketsAvailable: true,
  },
];

const shopItems = [
  {
    id: 1,
    name: 'Summer Music Fest T-Shirt',
    price: 24.99,
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=200&h=200&fit=crop',
  },
  {
    id: 2,
    name: 'Limited Edition Hoodie',
    price: 49.99,
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=200&h=200&fit=crop',
  },
  {
    id: 3,
    name: 'Vinyl Record - Sunset Dreams',
    price: 29.99,
    image: 'https://images.unsplash.com/photo-1603048588665-791ca8aea617?w=200&h=200&fit=crop',
  },
  {
    id: 4,
    name: 'Signed Poster',
    price: 15.99,
    image: 'https://images.unsplash.com/photo-1580902314887-6eb6c2f7b1b3?w=200&h=200&fit=crop',
  },
];

const channels = [
  {
    id: 1,
    name: 'Music Discussion',
    members: 1234,
    description: 'Talk about music, events, and more.',
  },
  {
    id: 2,
    name: 'Event Updates',
    members: 567,
    description: 'Get latest news on upcoming events.',
  },
  {
    id: 3,
    name: 'Fan Club',
    members: 2345,
    description: 'Exclusive content for superfans.',
  },
];

export default function CreatorProfile() {
  const [activeTab, setActiveTab] = useState('events');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(creator.followers);

  const tabs = [
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'shop', label: 'Shop', icon: ShoppingBag },
    { id: 'channels', label: 'Channels', icon: MessageCircle },
    { id: 'about', label: 'About', icon: Users },
  ];

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
    setFollowerCount(prev => isFollowing ? prev - 1 : prev + 1);
  };

  const formatFollowers = (num) => {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num.toString();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <main className="flex-1">
        {/* Cover Image */}
        <div className="h-64 md:h-80 relative">
          <img
            src={creator.coverImage}
            alt="Cover"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
        </div>

        {/* Profile Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative -mt-20 mb-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between">
              <div className="flex items-end space-x-5">
                <div className="flex-shrink-0">
                  <div className="relative">
                    <img
                      className="h-32 w-32 rounded-full ring-4 ring-white object-cover"
                      src={creator.avatar}
                      alt={creator.name}
                    />
                  </div>
                </div>
                <div className="mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{creator.name}</h1>
                  <p className="text-lg text-gray-600">{creator.handle}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {creator.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {formatFollowers(followerCount)} followers
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 mt-4 md:mt-0">
                <button
                  onClick={handleFollow}
                  className={`px-6 py-2 rounded-lg font-medium transition ${
                    isFollowing
                      ? 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
                <button className="border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 p-2 rounded-lg">
                  <Share2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Bio */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-8">
            <p className="text-gray-700 leading-relaxed">{creator.bio}</p>
            <div className="flex flex-wrap gap-4 mt-4 text-sm">
              {creator.categories.map((cat) => (
                <span key={cat} className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full">
                  {cat}
                </span>
              ))}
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
          <div className="mb-12">
            {/* Events Tab */}
            {activeTab === 'events' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Upcoming Events</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {upcomingEvents.map((event) => (
                    <div key={event.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
                      <img src={event.image} alt={event.title} className="w-full h-40 object-cover" />
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900">{event.title}</h3>
                        <div className="mt-2 space-y-1 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4 text-indigo-600" />
                            {event.date}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4 text-indigo-600" />
                            {event.time}
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4 text-indigo-600" />
                            {event.location}
                          </div>
                        </div>
                        <div className="mt-4 flex items-center justify-between">
                          <span className="font-bold text-indigo-600">${event.price}</span>
                          <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                            Buy Ticket
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-center mt-8">
                  <button className="text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center">
                    View all events <ChevronRight className="h-4 w-4 ml-1" />
                  </button>
                </div>
              </div>
            )}

            {/* Shop Tab */}
            {activeTab === 'shop' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Merchandise</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {shopItems.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
                      <img src={item.image} alt={item.name} className="w-full h-40 object-cover" />
                      <div className="p-4">
                        <h3 className="font-semibold text-gray-900">{item.name}</h3>
                        <p className="text-lg font-bold text-indigo-600 mt-2">${item.price}</p>
                        <button className="mt-3 w-full bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium">
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="text-center mt-8">
                  <button className="text-indigo-600 hover:text-indigo-700 font-medium inline-flex items-center">
                    Visit full shop <ChevronRight className="h-4 w-4 ml-1" />
                  </button>
                </div>
              </div>
            )}

            {/* Channels Tab */}
            {activeTab === 'channels' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Discussion Channels</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {channels.map((channel) => (
                    <div key={channel.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">{channel.name}</h3>
                        <span className="text-sm text-gray-600">{channel.members} members</span>
                      </div>
                      <p className="text-sm text-gray-600 mb-4">{channel.description}</p>
                      <button className="text-indigo-600 hover:text-indigo-700 font-medium text-sm">
                        Join Channel
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* About Tab */}
            {activeTab === 'about' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">About {creator.name}</h2>
                <div className="prose max-w-none">
                  <p className="text-gray-700 leading-relaxed mb-4">
                    {creator.bio}
                  </p>
                  <p className="text-gray-700 leading-relaxed">
                    Alex Rivera is a Miami-based DJ and music producer known for his energetic sets and hit album "Sunset Dreams". 
                    With over a decade of experience, he has performed at major festivals worldwide and collaborated with top artists. 
                    He's passionate about connecting with fans through music and live events.
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Links</h3>
                    <ul className="space-y-2">
                      <li>
                        <a href={creator.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700">
                          <Globe className="h-4 w-4" />
                          {creator.website.replace(/^https?:\/\//, '')}
                        </a>
                      </li>
                      <li>
                        <a href={`https://twitter.com/${creator.social.twitter}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700">
                          <Twitter className="h-4 w-4" />
                          @{creator.social.twitter}
                        </a>
                      </li>
                      <li>
                        <a href={`https://instagram.com/${creator.social.instagram}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700">
                          <Instagram className="h-4 w-4" />
                          @{creator.social.instagram}
                        </a>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 mb-3">Stats</h3>
                    <ul className="space-y-2 text-gray-700">
                      <li className="flex justify-between">
                        <span>Followers</span>
                        <span className="font-medium">{formatFollowers(followerCount)}</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Following</span>
                        <span className="font-medium">{formatFollowers(creator.following)}</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Events hosted</span>
                        <span className="font-medium">24</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Joined</span>
                        <span className="font-medium">March 2022</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}