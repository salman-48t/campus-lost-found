import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { registerUser } from "../services/api";
import "./register.css";

export default function Register() {

  const navigate = useNavigate();

  // STATES

  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // REGISTER FUNCTION

  const handleRegister = async (e) => {

    e.preventDefault();

    // VALIDATE STUDENT ID

    if (studentId.length !== 9) {

      alert("Student ID must be exactly 9 digits");

      return;
    }

    // VALIDATE PASSWORD

    if (password !== confirmPassword) {

      alert("Passwords do not match");

      return;
    }

    try {
      await registerUser({
        fullName,
        studentId,
        email,
        password,
      });

      alert("Registration Successful!");

      navigate("/login");
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="register-page">

      <div className="register-container">

        {/* LEFT SIDE */}

        <div className="register-left">

          <h1>
            Join Campus Lost & Found
          </h1>

          <p>
            Create your account to report lost items,
            search found belongings,
            and connect with students across campus.
          </p>

          <img
            src="https://cdn-icons-png.flaticon.com/512/4076/4076478.png"
            alt="Register"
          />

        </div>

        {/* RIGHT SIDE */}

        <div className="register-right">

          <h2>Create Account</h2>

          <p className="subtitle">
            Register to get started
          </p>

          <form
            className="register-form"
            onSubmit={handleRegister}
          >

            {/* FULL NAME */}

            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) =>
                setFullName(e.target.value)
              }
              required
            />

            {/* STUDENT ID */}

            <input
              type="text"
              placeholder="Student ID (9 digits)"
              value={studentId}
              onChange={(e) =>
                setStudentId(e.target.value)
              }
              required
            />

            {/* EMAIL */}

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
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

            {/* CONFIRM PASSWORD */}

            <input
              type="password"
              placeholder="Confirm Password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(e.target.value)
              }
              required
            />

            {/* BUTTON */}

            <button type="submit">
              Register
            </button>

          </form>

          <p className="login-text">

            Already have an account?

            {" "}

            <Link to="/login">
              Login
            </Link>

          </p>

        </div>

      </div>

    </div>
  );
}
