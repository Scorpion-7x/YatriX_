import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import Navbar from "./components/Navbar.jsx";
import { Login, Register } from "./pages/AuthPages.jsx";
import Community from "./pages/Community.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Discover from "./pages/Discover.jsx";
import Explore from "./pages/Explore.jsx";
import GuidePage from "./pages/GuidePage.jsx";
import Landing from "./pages/Landing.jsx";
import PostPage from "./pages/PostPage.jsx";
import Profile from "./pages/Profile.jsx";
import SavedPlaces from "./pages/SavedPlaces.jsx";
import TripDetail from "./pages/TripDetail.jsx";
import { NewTrip, TripsList } from "./pages/Trips.jsx";
import Weather from "./pages/Weather.jsx";

// Redirects to /login if nobody is logged in
function Protected({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
}

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="font-mono text-7xl font-bold text-clay">404</p>
      <h1 className="mt-4 text-3xl font-bold">You've wandered off the map</h1>
      <Link to="/" className="btn-primary mt-8">
        Take me home
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
          <Route path="/trips" element={<Protected><TripsList /></Protected>} />
          <Route path="/trips/new" element={<Protected><NewTrip /></Protected>} />
          <Route path="/trips/:tripId" element={<Protected><TripDetail /></Protected>} />
          <Route path="/places" element={<Protected><SavedPlaces /></Protected>} />
          <Route path="/discover" element={<Protected><Discover /></Protected>} />
          <Route path="/discover/:guideId" element={<Protected><GuidePage /></Protected>} />
          <Route path="/explore" element={<Protected><Explore /></Protected>} />
          <Route path="/explore/:communityId" element={<Protected><Community /></Protected>} />
          <Route path="/posts/:postId" element={<Protected><PostPage /></Protected>} />
          <Route path="/weather" element={<Protected><Weather /></Protected>} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="border-t border-line py-8 text-center text-xs text-ink-soft">
        YatriX · Smart Travel Management · DBW Project, JIIT Noida
      </footer>
    </div>
  );
}
