import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaUserShield } from "react-icons/fa";
import { loginUser } from "../services/api";
import "./login.css";

export default function Login() {

  const navigate = useNavigate();

  // STATES

  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");

  // LOGIN FUNCTION

  const handleLogin = async (e) => {

    e.preventDefault();

    try {
      const data = await loginUser({
        identifier: studentId,
        password,
      });

      localStorage.setItem(
        "currentUser",
        JSON.stringify(data.user)
      );

      localStorage.setItem(
        "isLoggedIn",
        true
      );

      alert("Login Successful!");

      navigate(data.user.isAdmin ? "/admin" : "/dashboard");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="login-page">

      <div className="login-container">

        {/* LEFT SIDE */}

        <div className="login-left">

          <h1>Campus Lost & Found</h1>

          <p>
            Report lost items, search found belongings,
            and help students reconnect
            with their valuables.
          </p>

          <img
            src="https://cdn-icons-png.flaticon.com/512/6195/6195700.png"
            alt="Lost and Found"
          />

        </div>

        {/* RIGHT SIDE */}

        <div className="login-right">

          <Link
            className="admin-access-link"
            to="/admin"
            title="Admin dashboard"
          >
            <FaUserShield />
            Admin Access
          </Link>

          <h2>Welcome Back</h2>

          <p className="subtitle">
            Login to continue
          </p>

          <form
            className="login-form"
            onSubmit={handleLogin}
          >

            {/* STUDENT ID */}

            <input
              type="text"
              placeholder="Student ID or Email"
              value={studentId}
              onChange={(e) =>
                setStudentId(e.target.value)
              }
              required
            />

            {/* PASSWORD */}

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />

            {/* LOGIN BUTTON */}

            <button type="submit">
              Login
            </button>

          </form>

          <p className="register-text">

            Don’t have an account?

            {" "}

            <Link to="/register">
              Register
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}
