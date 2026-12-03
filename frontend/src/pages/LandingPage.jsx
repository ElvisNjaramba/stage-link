import React from 'react';
import { useNavigate } from 'react-router-dom';
import { homeFor, useAuth } from '../hooks/useAuth';
import {
  Users,
  Calendar,
  Eye,
  ChevronRight,
  Play,
  Heart,
  Share2,
} from 'lucide-react';

// Sample data – replace with API calls in production
const featuredCreators = [
  {
    id: 1,
    name: 'Alex Rivera',
    handle: '@alexriviera',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop',
    followers: '12.5k',
    category: 'Music',
  },
  {
    id: 2,
    name: 'Sophie Chen',
    handle: '@sophiechen',
    avatar: 'https://images.unsplash.com/photo-1494790108777-629128b8b3f4?w=150&h=150&fit=crop',
    followers: '8.2k',
    category: 'Art',
  },
  {
    id: 3,
    name: 'Marcus Lee',
    handle: '@marcuslee',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop',
    followers: '24.1k',
    category: 'Tech',
  },
  {
    id: 4,
    name: 'Elena Rossi',
    handle: '@elenarossi',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop',
    followers: '6.9k',
    category: 'Fashion',
  },
];

const upcomingEvents = [
  {
    id: 1,
    title: 'Summer Music Fest',
    date: 'Jun 15, 2025',
    time: '8:00 PM',
    location: 'Miami, FL',
    price: '$29.99',
    image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=400&h=200&fit=crop',
    creator: 'Alex Rivera',
  },
  {
    id: 2,
    title: 'Digital Art Workshop',
    date: 'Jun 20, 2025',
    time: '3:00 PM',
    location: 'Online',
    price: '$15.00',
    image: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=400&h=200&fit=crop',
    creator: 'Sophie Chen',
  },
  {
    id: 3,
    title: 'Startup Pitch Night',
    date: 'Jun 25, 2025',
    time: '7:00 PM',
    location: 'San Francisco, CA',
    price: '$10.00',
    image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=400&h=200&fit=crop',
    creator: 'Marcus Lee',
  },
  {
    id: 4,
    title: 'Fashion Week Preview',
    date: 'Jul 2, 2025',
    time: '6:30 PM',
    location: 'New York, NY',
    price: '$45.00',
    image: 'https://images.unsplash.com/photo-1515378798138-4f9e9c3a9e3a?w=400&h=200&fit=crop',
    creator: 'Elena Rossi',
  },
];

const liveStreams = [
  {
    id: 1,
    title: 'Live DJ Set',
    creator: 'Alex Rivera',
    viewers: 234,
    thumbnail: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&h=225&fit=crop',
    avatar: featuredCreators[0].avatar,
  },
  {
    id: 2,
    title: 'Digital Painting Session',
    creator: 'Sophie Chen',
    viewers: 89,
    thumbnail: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=400&h=225&fit=crop',
    avatar: featuredCreators[1].avatar,
  },
  {
    id: 3,
    title: 'Coding Live: Build an App',
    creator: 'Marcus Lee',
    viewers: 567,
    thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=400&h=225&fit=crop',
    avatar: featuredCreators[2].avatar,
  },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const accountPath = user?.role === 'creator' ? homeFor(user) : '/user/profile';

  return (
    <div className="bg-white min-h-screen">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <span className="font-bold text-xl text-gray-900">CreatorSpace</span>
            </div>
            <div className="hidden md:flex items-center space-x-8">
              <a href="#" className="text-gray-700 hover:text-indigo-600">Home</a>
              <a href="#" className="text-gray-700 hover:text-indigo-600">Events</a>
              <a href="#" className="text-gray-700 hover:text-indigo-600">Creators</a>
              <a
                href="/live"
                onClick={(e) => { e.preventDefault(); navigate('/live'); }}
                className="text-gray-700 hover:text-indigo-600"
              >
                Live
              </a>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <button
                    onClick={() => { signOut(); navigate('/login'); }}
                    className="text-gray-700 hover:text-indigo-600 font-medium"
                  >
                    Sign Out
                  </button>
                  <button
                    onClick={() => navigate(accountPath)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium"
                  >
                    {user.role === 'creator' ? 'Dashboard' : 'My Profile'}
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => navigate('/login')}
                    className="text-gray-700 hover:text-indigo-600 font-medium"
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => navigate('/register')}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium"
                  >
                    Get Started
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-indigo-50 to-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                Discover amazing events & live streams from top creators
              </h1>
              <p className="mt-4 text-lg text-gray-600">
                Join thousands of fans attending exclusive events, buying merch, and connecting with their favorite creators.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2">
                  Explore Events <ChevronRight className="h-5 w-5" />
                </button>
                <button
                  onClick={() => navigate(user ? accountPath : '/register')}
                  className="border border-gray-300 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-lg font-semibold"
                >
                  Become a Creator
                </button>
              </div>
              <div className="mt-8 flex items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Users className="h-5 w-5 text-indigo-600" />
                  <span>50k+ active users</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-5 w-5 text-indigo-600" />
                  <span>200+ events monthly</span>
                </div>
              </div>
            </div>
            <div className="hidden md:block">
              <img
                src="https://images.unsplash.com/photo-1523580494863-6f3b9a5e6e5a?w=600&h=400&fit=crop"
                alt="Hero"
                className="rounded-2xl shadow-xl"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Creators */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Featured Creators</h2>
            <a href="#" className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center">
              View all <ChevronRight className="h-4 w-4 ml-1" />
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredCreators.map((creator) => (
              <div key={creator.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition">
                <div className="flex items-center gap-4">
                  <img
                    src={creator.avatar}
                    alt={creator.name}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900">{creator.name}</h3>
                    <p className="text-sm text-gray-500">{creator.handle}</p>
                    <p className="text-xs text-indigo-600 mt-1">{creator.category}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm text-gray-600">{creator.followers} followers</span>
                  <button className="border border-indigo-600 text-indigo-600 hover:bg-indigo-50 px-3 py-1 rounded-full text-sm font-medium">
                    Follow
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Upcoming Events</h2>
            <a href="#" className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center">
              Browse all <ChevronRight className="h-4 w-4 ml-1" />
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {upcomingEvents.map((event) => (
              <div key={event.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
                <img src={event.image} alt={event.title} className="w-full h-40 object-cover" />
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900">{event.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">by {event.creator}</p>
                  <div className="mt-3 flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-1 text-indigo-600" />
                    {event.date} • {event.time}
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-bold text-indigo-600">{event.price}</span>
                    <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded-lg text-sm">
                      Get Ticket
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Now */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900">Live Now</h2>
            <a href="#" className="text-indigo-600 hover:text-indigo-700 font-medium flex items-center">
              Watch all <ChevronRight className="h-4 w-4 ml-1" />
            </a>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveStreams.map((stream) => (
              <div key={stream.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition group cursor-pointer">
                <div className="relative">
                  <img src={stream.thumbnail} alt={stream.title} className="w-full h-48 object-cover" />
                  <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <Play className="h-12 w-12 text-white" />
                  </div>
                  <span className="absolute top-2 left-2 bg-red-600 text-white text-xs px-2 py-1 rounded-full flex items-center">
                    <span className="w-2 h-2 bg-white rounded-full mr-1 animate-pulse"></span>
                    LIVE
                  </span>
                  <span className="absolute top-2 right-2 bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded-full flex items-center">
                    <Eye className="h-3 w-3 mr-1" /> {stream.viewers}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-3">
                    <img src={stream.avatar} alt={stream.creator} className="w-8 h-8 rounded-full" />
                    <div>
                      <h3 className="font-semibold text-gray-900">{stream.title}</h3>
                      <p className="text-sm text-gray-600">{stream.creator}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">For Fans</h3>
              <p className="text-gray-600">Discover events, follow creators, buy tickets and merch, and join live streams.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Play className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">For Creators</h3>
              <p className="text-gray-600">Host events, sell tickets, start live streams, and build your community.</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="h-8 w-8 text-indigo-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Earn & Connect</h3>
              <p className="text-gray-600">Creators earn from ticket sales, and fans get exclusive access to content.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">C</span>
                </div>
                <span className="font-bold text-xl text-white">CreatorSpace</span>
              </div>
              <p className="text-sm">The ultimate platform for creators and fans to connect through live experiences.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Events</a></li>
                <li><a href="#" className="hover:text-white">Creators</a></li>
                <li><a href="#" className="hover:text-white">Live</a></li>
                <li><a href="#" className="hover:text-white">Pricing</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white">Help Center</a></li>
                <li><a href="#" className="hover:text-white">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white">Contact Us</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Follow Us</h4>
              <div className="flex space-x-4">
                <a href="#" className="hover:text-white">Twitter</a>
                <a href="#" className="hover:text-white">Instagram</a>
                <a href="#" className="hover:text-white">Discord</a>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-center">
            &copy; 2026 CreatorSpace. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}