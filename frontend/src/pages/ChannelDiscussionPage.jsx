import React, { useState, useEffect, useRef } from 'react';
import {
  MessageCircle,
  Users,
  Send,
  MoreVertical,
  Trash2,
  AlertCircle,
  UserX,
  ChevronLeft,
  ChevronRight,
  Search,
  Phone,
  Video,
  Info,
} from 'lucide-react';


// Sample data – replace with API calls
const channelInfo = {
  id: 1,
  name: 'Music Discussion',
  description: 'Talk about music, events, and releases.',
  memberCount: 1234,
  visibility: 'public',
  isModerator: true, // For demo – show moderation tools
};

const initialMessages = [
  {
    id: 1,
    user: {
      id: 101,
      name: 'Alex Rivera',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop',
      isModerator: true,
    },
    text: 'Hey everyone! Welcome to the Music Discussion channel 🎵',
    timestamp: '2025-05-14T10:30:00Z',
  },
  {
    id: 2,
    user: {
      id: 102,
      name: 'MusicLover',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40&h=40&fit=crop',
      isModerator: false,
    },
    text: 'So excited for the Summer Fest! Any set times yet?',
    timestamp: '2025-05-14T10:32:00Z',
  },
  {
    id: 3,
    user: {
      id: 103,
      name: 'DJ Fan',
      avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=40&h=40&fit=crop',
      isModerator: false,
    },
    text: 'I heard Alex is playing at 8 PM 🔥',
    timestamp: '2025-05-14T10:33:30Z',
  },
  {
    id: 4,
    user: {
      id: 101,
      name: 'Alex Rivera',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop',
      isModerator: true,
    },
    text: 'Yes, I’ll be on at 8! See you all there.',
    timestamp: '2025-05-14T10:35:00Z',
  },
];

const initialMembers = [
  { id: 101, name: 'Alex Rivera', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop', role: 'moderator', online: true },
  { id: 102, name: 'MusicLover', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=40&h=40&fit=crop', role: 'member', online: true },
  { id: 103, name: 'DJ Fan', avatar: 'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=40&h=40&fit=crop', role: 'member', online: false },
  { id: 104, name: 'Sophie Chen', avatar: 'https://images.unsplash.com/photo-1494790108777-629128b8b3f4?w=40&h=40&fit=crop', role: 'member', online: true },
  { id: 105, name: 'Marcus Lee', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop', role: 'member', online: false },
];

export default function ChannelDiscussionPage() {
  const [messages, setMessages] = useState(initialMessages);
  const [newMessage, setNewMessage] = useState('');
  const [members, setMembers] = useState(initialMembers);
  const [showMemberSidebar, setShowMemberSidebar] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const messagesEndRef = useRef(null);

  // Simulate real-time new messages (for demo)
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly add a new message from a random member
      const randomMember = members[Math.floor(Math.random() * members.length)];
      const newMsg = {
        id: Date.now(),
        user: {
          id: randomMember.id,
          name: randomMember.name,
          avatar: randomMember.avatar,
          isModerator: randomMember.role === 'moderator',
        },
        text: `Auto message from ${randomMember.name}`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, newMsg]);
    }, 30000); // every 30 seconds

    return () => clearInterval(interval);
  }, [members]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const currentUser = {
      id: 999, // In real app, get from auth
      name: 'You',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop',
      isModerator: false,
    };

    const msg = {
      id: Date.now(),
      user: currentUser,
      text: newMessage,
      timestamp: new Date().toISOString(),
    };

    setMessages([...messages, msg]);
    setNewMessage('');
  };

  const handleDeleteMessage = (messageId) => {
    if (window.confirm('Delete this message?')) {
      setMessages(messages.filter(m => m.id !== messageId));
    }
  };

  const handleMuteUser = (userId) => {
    alert(`Mute user ${userId} (demo)`);
  };

  const handleKickUser = (userId) => {
    alert(`Kick user ${userId} (demo)`);
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const filteredMembers = members.filter(member =>
    member.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="flex flex-1 overflow-hidden">
        {/* Main chat area */}
        <div className="flex-1 flex flex-col bg-white">
          {/* Channel header */}
          <div className="border-b border-gray-200 px-4 py-3 flex items-center justify-between bg-white">
            <div className="flex items-center gap-3">
              <MessageCircle className="h-6 w-6 text-indigo-600" />
              <div>
                <h1 className="text-lg font-semibold text-gray-900">{channelInfo.name}</h1>
                <p className="text-sm text-gray-600">{channelInfo.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100 lg:hidden" onClick={() => setShowMemberSidebar(!showMemberSidebar)}>
                <Users className="h-5 w-5" />
              </button>
              <button className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100">
                <Phone className="h-5 w-5" />
              </button>
              <button className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100">
                <Video className="h-5 w-5" />
              </button>
              <button className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100">
                <Info className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Messages container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((message) => (
              <div key={message.id} className="flex items-start gap-3 group">
                <img
                  src={message.user.avatar}
                  alt={message.user.name}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className={`text-sm font-semibold ${message.user.isModerator ? 'text-indigo-600' : 'text-gray-900'}`}>
                      {message.user.name}
                    </span>
                    <span className="text-xs text-gray-500">{formatTime(message.timestamp)}</span>
                  </div>
                  <p className="text-sm text-gray-800 mt-1">{message.text}</p>
                </div>
                {/* Moderation tools (only for moderators) */}
                {channelInfo.isModerator && (
                  <div className="opacity-0 group-hover:opacity-100 transition flex gap-1">
                    <button
                      onClick={() => handleDeleteMessage(message.id)}
                      className="text-gray-400 hover:text-red-600"
                      title="Delete message"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleMuteUser(message.user.id)}
                      className="text-gray-400 hover:text-yellow-600"
                      title="Mute user"
                    >
                      <AlertCircle className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => handleKickUser(message.user.id)}
                      className="text-gray-400 hover:text-red-600"
                      title="Kick user"
                    >
                      <UserX className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Message input */}
          <div className="border-t border-gray-200 p-4 bg-white">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Send className="h-4 w-4" />
                Send
              </button>
            </form>
          </div>
        </div>

        {/* Member sidebar – hidden on mobile unless toggled */}
        <div
          className={`
            ${showMemberSidebar ? 'block' : 'hidden'} 
            lg:block w-80 border-l border-gray-200 bg-white overflow-y-auto
          `}
        >
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-semibold text-gray-900">Members</h2>
              <span className="text-sm text-gray-600">{members.length} total</span>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search members..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>
          <div className="p-2">
            {filteredMembers.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                    <span
                      className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                        member.online ? 'bg-green-500' : 'bg-gray-400'
                      }`}
                    ></span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{member.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{member.role}</p>
                  </div>
                </div>
                {channelInfo.isModerator && member.role !== 'moderator' && (
                  <button className="text-gray-400 hover:text-gray-600">
                    <MoreVertical className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}