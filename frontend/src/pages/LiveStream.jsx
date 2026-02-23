import React, { useState, useEffect, useRef } from 'react';
import {
  Video,
  Mic,
  MicOff,
  Camera,
  CameraOff,
  Play,
  StopCircle,
  Settings,
  Calendar,
  Clock,
  Users,
  MessageCircle,
  Send,
  Smile,
  MoreVertical,
  Trash2,
  AlertCircle,
} from 'lucide-react';


// Dummy chat messages
const initialMessages = [
  {
    id: 1,
    user: 'Alex_Fan',
    message: '🔥🔥🔥 This is amazing!',
    timestamp: '2 min ago',
    isModerator: false,
  },
  {
    id: 2,
    user: 'MusicLover',
    message: 'When does the set start?',
    timestamp: '1 min ago',
    isModerator: false,
  },
  {
    id: 3,
    user: 'Creator',
    message: 'Just a few more minutes!',
    timestamp: '30 sec ago',
    isModerator: true,
  },
];

export default function LiveStream() {
  const [isLive, setIsLive] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [viewerCount, setViewerCount] = useState(0);
  const [chatMessages, setChatMessages] = useState(initialMessages);
  const [newMessage, setNewMessage] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [streamKey] = useState('live_1234567890abcdef');
  const [scheduledStreams, setScheduledStreams] = useState([
    {
      id: 1,
      title: 'Evening DJ Set',
      date: '2025-05-20',
      time: '20:00',
    },
    {
      id: 2,
      title: 'Behind the Scenes',
      date: '2025-05-22',
      time: '15:00',
    },
  ]);

  const chatContainerRef = useRef(null);

  // Simulate viewer count when live
  useEffect(() => {
    let interval;
    if (isLive) {
      setViewerCount(42); // initial
      interval = setInterval(() => {
        setViewerCount(prev => prev + Math.floor(Math.random() * 5));
      }, 10000);
    } else {
      setViewerCount(0);
    }
    return () => clearInterval(interval);
  }, [isLive]);

  // Auto-scroll chat to bottom on new messages
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const handleStartLive = () => {
    setIsLive(true);
  };

  const handleStopLive = () => {
    setIsLive(false);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    const msg = {
      id: Date.now(),
      user: 'Creator (You)',
      message: newMessage,
      timestamp: 'just now',
      isModerator: true,
    };
    setChatMessages([...chatMessages, msg]);
    setNewMessage('');
  };

  const handleDeleteMessage = (id) => {
    setChatMessages(chatMessages.filter(msg => msg.id !== id));
  };

  const handleMuteUser = (username) => {
    // In real app, you'd call an API
    alert(`Muted ${username} (demo)`);
  };

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col">
      <div className="flex flex-1">
        <main className="flex-1 p-6 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <h1 className="text-2xl font-semibold text-white mb-4 sm:mb-0">
                Live Stream
              </h1>
              <div className="flex items-center gap-3">
                {isLive ? (
                  <div className="flex items-center gap-2 bg-red-600 text-white px-3 py-1.5 rounded-full">
                    <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                    <span className="text-sm font-medium">LIVE</span>
                    <span className="text-sm">{viewerCount} watching</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 bg-gray-800 text-gray-300 px-3 py-1.5 rounded-full">
                    <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                    <span className="text-sm">Offline</span>
                  </div>
                )}
              </div>
            </div>

            {/* Main Grid: Video + Chat */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Video and Controls (2/3 width) */}
              <div className="lg:col-span-2 space-y-4">
                {/* Video Player */}
                <div className="bg-black rounded-xl overflow-hidden aspect-video relative">
                  {isLive ? (
                    <video
                      className="w-full h-full object-cover"
                      poster="https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=1200&h=675&fit=crop"
                      autoPlay
                      muted
                      loop
                    >
                      <source src="#" type="video/mp4" />
                    </video>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-800">
                      <div className="text-center">
                        <Video className="h-16 w-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400">Camera preview will appear here when you go live</p>
                      </div>
                    </div>
                  )}
                  {/* Overlay for stream info */}
                  {isLive && (
                    <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-2">
                      <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                      <span>LIVE</span>
                      <span>•</span>
                      <Users className="h-4 w-4" />
                      <span>{viewerCount}</span>
                    </div>
                  )}
                </div>

                {/* Stream Controls */}
                <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                  <div className="flex flex-wrap items-center gap-4">
                    {!isLive ? (
                      <button
                        onClick={handleStartLive}
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-medium"
                      >
                        <Play className="h-5 w-5" />
                        Go Live
                      </button>
                    ) : (
                      <button
                        onClick={handleStopLive}
                        className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 font-medium"
                      >
                        <StopCircle className="h-5 w-5" />
                        End Stream
                      </button>
                    )}
                    <button
                      onClick={() => setIsMicOn(!isMicOn)}
                      className={`p-3 rounded-lg ${
                        isMicOn
                          ? 'bg-gray-700 text-white hover:bg-gray-600'
                          : 'bg-red-600 text-white hover:bg-red-700'
                      }`}
                    >
                      {isMicOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
                    </button>
                    <button
                      onClick={() => setIsCameraOn(!isCameraOn)}
                      className={`p-3 rounded-lg ${
                        isCameraOn
                          ? 'bg-gray-700 text-white hover:bg-gray-600'
                          : 'bg-red-600 text-white hover:bg-red-700'
                      }`}
                    >
                      {isCameraOn ? <Camera className="h-5 w-5" /> : <CameraOff className="h-5 w-5" />}
                    </button>
                    <button
                      onClick={() => setShowSettings(!showSettings)}
                      className="p-3 rounded-lg bg-gray-700 text-white hover:bg-gray-600"
                    >
                      <Settings className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Stream Key (collapsible) */}
                  {showSettings && (
                    <div className="mt-4 p-4 bg-gray-700 rounded-lg">
                      <p className="text-sm text-gray-300 mb-2">Stream Key (for OBS etc.)</p>
                      <div className="flex items-center gap-2">
                        <code className="bg-gray-900 text-green-400 px-3 py-2 rounded flex-1 text-sm">
                          {streamKey}
                        </code>
                        <button
                          onClick={() => navigator.clipboard.writeText(streamKey)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded text-sm"
                        >
                          Copy
                        </button>
                      </div>
                      <p className="text-xs text-gray-400 mt-2">
                        Keep this key private. Anyone with it can stream to your account.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Chat */}
              <div className="bg-gray-800 rounded-xl border border-gray-700 flex flex-col h-[calc(100vh-12rem)] lg:h-auto">
                <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5 text-indigo-400" />
                    <h2 className="font-semibold text-white">Live Chat</h2>
                  </div>
                  <span className="text-sm text-gray-400">{chatMessages.length} messages</span>
                </div>

                {/* Messages */}
                <div
                  ref={chatContainerRef}
                  className="flex-1 overflow-y-auto p-4 space-y-4"
                  style={{ maxHeight: '400px' }}
                >
                  {chatMessages.map((msg) => (
                    <div key={msg.id} className="flex items-start gap-2 group">
                      <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {msg.user.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className={`text-sm font-medium ${msg.isModerator ? 'text-indigo-400' : 'text-white'}`}>
                            {msg.user}
                          </span>
                          <span className="text-xs text-gray-500">{msg.timestamp}</span>
                        </div>
                        <p className="text-sm text-gray-300">{msg.message}</p>
                      </div>
                      {isLive && (
                        <div className="opacity-0 group-hover:opacity-100 transition flex gap-1">
                          <button
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="text-gray-500 hover:text-red-500"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleMuteUser(msg.user)}
                            className="text-gray-500 hover:text-yellow-500"
                            title="Mute"
                          >
                            <AlertCircle className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Message Input */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-700">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="text-gray-400 hover:text-white"
                    >
                      <Smile className="h-5 w-5" />
                    </button>
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-white placeholder-gray-400 focus:ring-indigo-500 focus:border-indigo-500"
                      disabled={!isLive}
                    />
                    <button
                      type="submit"
                      disabled={!isLive}
                      className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-3 py-2 rounded-lg"
                    >
                      <Send className="h-5 w-5" />
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Scheduled Streams Section */}
            <div className="mt-8 bg-gray-800 rounded-xl border border-gray-700 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-indigo-400" />
                  Scheduled Streams
                </h2>
                <button className="text-indigo-400 hover:text-indigo-300 text-sm font-medium">
                  + Schedule New
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {scheduledStreams.map((stream) => (
                  <div key={stream.id} className="bg-gray-700 rounded-lg p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-medium text-white">{stream.title}</h3>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {stream.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {stream.time}
                        </span>
                      </div>
                    </div>
                    <button className="text-indigo-400 hover:text-indigo-300 text-sm font-medium">
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}