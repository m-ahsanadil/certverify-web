import { useState } from "react";
import "./login.css";
import { loginUser } from "./api/api.js"; // path check kar lena
import BrandLogo from "./brandlogo.jsx";

export default function Login2({ onLogin }) {
  const [showPass, setShowPass] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Please enter email and password");
      return;
    }

    try {
      const response = await loginUser({
        email: username,
        password,
      });

      if (response.status === "TRUE") {
        localStorage.setItem("authToken", response.token);
        onLogin(); // dashboard
      } else {
        setError("Login failed");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-wrapper-2">
      <div className="circle circle1"></div>
      <div className="circle circle2"></div>

      <div className="glass-card-2">
        <BrandLogo className="login-logo-2" />

        <h2 className="title-2">Sign In</h2>

        {/* Email */}
        <div className="input-box-2 spaced-input">
          <input
            type="email"
            placeholder="Email"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        {/* Password + ORIGINAL Eye Icon */}
        <div className="input-box-2 spaced-input password-box">
          <input
            type={showPass ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <span
            className="eye-icon"
            onClick={() => setShowPass(!showPass)}
          >
            {showPass ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.458 12C3.732 7.943 7.523 5 12 5
                  c4.477 0 8.268 2.943 9.542 7
                  -1.274 4.057-5.065 7-9.542 7
                  -4.477 0-8.268-2.943-9.542-7z"
                />
                <circle cx="12" cy="12" r="3" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3l18 18M10.584 10.587
                  A3 3 0 0013.41 13.41
                  M9.88 9.88a3 3 0 014.24 4.24
                  M7.05 7.05C5.3 8.345 3.954 10.066 3 12
                  c1.274 4.057 5.065 7 9.542 7
                  1.69 0 3.3-.374 4.758-1.05
                  M17 17a9.956 9.956 0 003.205-4.159"
                />
              </svg>
            )}
          </span>
        </div>

        {error && <p className="error-text">{error}</p>}

        <button className="btn-2" onClick={handleLogin}>
          Login
        </button>
      </div>
    </div>
  );
}
