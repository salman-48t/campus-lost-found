import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
} from "react-router-dom";

import {
  FaUserCircle,
  FaTachometerAlt,
  FaSignOutAlt,
  FaUserShield,
} from "react-icons/fa";

import Home from "./pages/home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ReportItem from "./pages/Report";
import SearchItems from "./pages/Search";
import ItemDetails from "./pages/ItemDetails";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import Chat from "./pages/Chat";
import UserGuide from "./pages/UserGuide";
import NotFound from "./pages/NotFound";

import "./App.css";

function AppContent() {

  const navigate = useNavigate();

  // CURRENT USER

  const currentUser =
    JSON.parse(localStorage.getItem("currentUser"));

  // LOGOUT FUNCTION

  const handleLogout = () => {

    localStorage.removeItem("isLoggedIn");

    localStorage.removeItem("currentUser");

    alert("Logged Out Successfully");

    navigate("/");
  };

  return (
    <>

      {/* NAVBAR */}

      <nav className="navbar">

        {/* LOGO */}

        <div className="logo">
          Campus Lost & Found
        </div>

        {/* NAV LINKS */}

        <div className="nav-links">

          <Link to="/">Home</Link>

          <Link to="/search">
            Search
          </Link>

          <Link to="/report">
            Report Item
          </Link>

          <Link to="/guide">
            Guide
          </Link>

          {/* IF USER IS LOGGED IN */}

          {currentUser ? (

            <div className="profile-menu">

              {/* PROFILE ICON */}

              <div className="profile-icon">

                <FaUserCircle className="user-icon" />

                <span>
                  {currentUser.fullName}
                </span>

              </div>

              {/* DROPDOWN */}

              <div className="profile-dropdown">

                <Link to="/dashboard">

                  <FaTachometerAlt />

                  Dashboard

                </Link>

                {currentUser.isAdmin && (

                  <Link to="/admin">

                    <FaUserShield />

                    Admin

                  </Link>

                )}

                <button onClick={handleLogout}>

                  <FaSignOutAlt />

                  Logout

                </button>

              </div>

            </div>

          ) : (

            <>
              <Link to="/login">
                Login
              </Link>

              <Link to="/register">
                Register
              </Link>
            </>

          )}

        </div>

      </nav>

      {/* ROUTES */}

      <Routes>

        <Route
          path="/"
          element={<Home />}
        />

        <Route
          path="/search"
          element={<SearchItems />}
        />

        <Route
          path="/report"
          element={<ReportItem />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/details"
          element={<ItemDetails />}
        />

        <Route
          path="/chat"
          element={<Chat />}
        />

        <Route
          path="/guide"
          element={<UserGuide />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/admin"
          element={<AdminDashboard />}
        />

        <Route
          path="*"
          element={<NotFound />}
        />

      </Routes>

      {/* FOOTER */}

      <footer className="footer">

        <h3>
          Campus Lost & Found System
        </h3>

        <p>
          Azure Serverless Web Application
          for Woosong University
        </p>

        <small>
          © 2026 | Made by MR. B.B.SHAH
        </small>

      </footer>

    </>
  );
}

function App() {

  return (

    <BrowserRouter>

      <AppContent />

    </BrowserRouter>

  );
}

export default App;
