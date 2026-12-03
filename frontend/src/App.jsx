import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { RequireAuth, RequireRole } from "./app/guards";
import LandingPage from "./pages/LandingPage";

//CREATOR
import CreatorDashboard from "./pages/CreatorDashboard";
import Analytics from "./pages/Analytics";
import ShopManagement from "./pages/ShopManagement";
import LiveStream from "./pages/LiveStream";
import GoLive from "./pages/GoLive";
import LiveNow from "./pages/LiveNow";
import WatchLive from "./pages/WatchLive";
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

        {/* Creator area (must be a creator) */}
        <Route element={<RequireRole role="creator" />}>
          <Route path="/creator/dashboard" element={<CreatorDashboard />} />
          <Route path="/creator/analytics" element={<Analytics/>} />
          <Route path="/creator/shop/management" element={<ShopManagement/>} />
          <Route path="/events" element={<CreatorEvents/>} />
          <Route path="/channels/management" element={<ChannelsManagement/>} />
          <Route path="/creator/profile" element={<CreatorProfile/>} />
          <Route path="/channels/discussion" element={<ChannelDiscussionPage/>} />
          <Route path="/payment" element={<Payment/>} />
        </Route>

        {/* Going live also needs the paid activation (can_go_live) */}
        <Route element={<RequireRole role="creator" activated />}>
          <Route path="/livestream" element={<LiveStream/>} />
          <Route path="/studio/live" element={<GoLive/>} />
        </Route>

        {/* Public list of lives; watching needs a signed-in user */}
        <Route path="/live" element={<LiveNow />} />
        <Route element={<RequireAuth />}>
          <Route path="/live/:id" element={<WatchLive />} />
        </Route>

        {/* Any signed-in user */}
        <Route element={<RequireAuth />}>
          <Route path="/user/profile" element={<UserProfile/>} />
        </Route>

        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
      </Routes>
    </Router>
  );
}

export default App;
