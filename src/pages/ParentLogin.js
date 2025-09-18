import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const ParentLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await axios.post("http://localhost:3000/parent/login", {
        email,
        password,
      });

      // Store the token and parent details in localStorage
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("parentEmail", response.data.email);

      // Redirect to the parent's dashboard
      navigate("/parent-dashboard");
    } catch (error) {
      console.error("Login failed:", error.response?.data || error.message);
      setError("Login failed. Please check your credentials.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50">
      {/* Left Section: Image (Hidden on smaller screens) */}
    <div className="lg:w-1/2 w-full h-screen hidden lg:flex items-center justify-center">
    <img
        src="https://via.placeholder.com/600x600?text=Teacher+Login" // Replace with your image URL
        alt="Teacher Illustration"
        className="w-full h-full object-cover"
    />
    </div>


      {/* Right Section: Login Form */}
      <div className="lg:w-1/2 w-full flex flex-col justify-center px-8 lg:px-16 py-12 lg:py-0">
        <h2 className="text-4xl font-extrabold text-gray-800 mb-6 text-center lg:text-left">
          Parent Login
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white py-3 rounded-lg font-bold shadow-lg hover:shadow-2xl transform hover:scale-105 transition duration-200"
          >
            Login
          </button>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </form>
        <p className="text-sm text-gray-500 mt-6 text-center">
          Don't have an account?{" "}
          <button
            onClick={() => navigate("/parent-register")}
            className="text-pink-500 hover:underline font-bold"
          >
            Register Here
          </button>
        </p>
      </div>
    </div>
  );
};

export default ParentLogin;
