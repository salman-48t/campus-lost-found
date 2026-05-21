import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./login.css";

export default function Login() {

  const navigate = useNavigate();

  // STATES

  const [studentId, setStudentId] = useState("");
  const [password, setPassword] = useState("");

  // LOGIN FUNCTION

  const handleLogin = (e) => {

    e.preventDefault();

    // GET ALL USERS

    const users =
      JSON.parse(localStorage.getItem("users")) || [];

    // FIND MATCHED USER

    const matchedUser = users.find(
      (user) =>
        user.studentId === studentId &&
        user.password === password
    );

    // LOGIN SUCCESS

    if (matchedUser) {

      localStorage.setItem(
        "currentUser",
        JSON.stringify(matchedUser)
      );

      localStorage.setItem(
        "isLoggedIn",
        true
      );

      alert("Login Successful!");

      navigate("/dashboard");
    }

    // LOGIN FAILED

    else {

      alert("Invalid Student ID or Password");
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
              placeholder="Student ID"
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