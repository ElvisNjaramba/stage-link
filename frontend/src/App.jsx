import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";

//CREATOR
import CreatorDashboard from "./pages/CreatorDashboard";
import Analytics from "./pages/Analytics";
import ShopManagement from "./pages/ShopManagement";
import LiveStream from "./pages/LiveStream";
import CreatorEvents from "./pages/Events";
import ChannelsManagement from "./pages/ChannelsManagement";
import ChannelDiscussionPage from "./pages/ChannelDiscussionPage";
import CreatorProfile from "./pages/CreatorProfile";

// AUTHENTICATION
import Register from "./pages/Register";
import Login from "./pages/Login";
import Payment from "./pages/Payment";
import UserProfile from "./pages/UserProfile";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/creator/dashboard" element={<CreatorDashboard />} />
        <Route path="/creator/analytics" element={<Analytics/>} />
        <Route path="/creator/shop/management" element={<ShopManagement/>} />
        <Route path="/livestream" element={<LiveStream/>} />
        <Route path="/events" element={<CreatorEvents/>} />
        <Route path="/channels/management" element={<ChannelsManagement/>} />
        <Route path="/creator/profile" element={<CreatorProfile/>} />
        <Route path="/channels/discussion" element={<ChannelDiscussionPage/>} />

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/payment" element={<Payment/>} />
        <Route path="/user/profile" element={<UserProfile/>} />
      </Routes>
    </Router>
  );
}

export default App;
