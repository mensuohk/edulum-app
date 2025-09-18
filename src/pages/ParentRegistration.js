import React, { useState } from "react";
import axios from "axios";

const ParentRegistration = () => {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [studentID, setStudentID] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      // Send registration details to the backend
      const response = await axios.post("http://localhost:3000/parent/register", {
        email,
        phone,
        studentID,
      });

      // Redirect to the generated Paystack link
      const paymentLink = response.data.paymentUrl;
      if (paymentLink) {
        setSuccess("Redirecting to payment...");
        window.location.href = paymentLink; // Automatically open the link
      } else {
        setError("Failed to generate payment link. Please try again.");
      }
    } catch (error) {
      console.error("Registration failed:", error.response?.data || error.message);
      setError("Registration failed. Please check your details and try again.");

    if (error.response) {
        const { status, data } = error.response;

        // Handle different error cases
        if (status === 400 && data.message === "Parent already registered. Please log in instead.") {
          setError("You are already registered. Please login.");
        } else if (status === 400 && data.message === "Invalid student ID") {
          setError("Invalid student ID. Please check and try again.");
        } else {
          setError("An unexpected error occurred. Please try again.");
        }
      } else {
        setError("Unable to connect to the server. Please try again later.");
      }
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


      {/* Right Section: Registration Form */}
      <div className="lg:w-1/2 w-full flex flex-col justify-center px-8 lg:px-16 py-12 lg:py-0">
        <h2 className="text-4xl font-extrabold text-gray-800 mb-6 text-center lg:text-left">
          Parent Registration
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
              type="tel"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>
          <div>
            <input
              type="text"
              placeholder="Student ID"
              value={studentID}
              onChange={(e) => setStudentID(e.target.value)}
              required
              className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-gradient-to-r from-pink-400 to-pink-500 text-white py-3 rounded-lg font-bold shadow-lg hover:shadow-2xl transform hover:scale-105 transition duration-200"
          >
            Register
          </button>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          {success && <p className="text-green-500 text-sm mt-2">{success}</p>}
        </form>
        <p className="text-sm text-gray-500 mt-6 text-center">
          Already have an account?{" "}
          <button
            onClick={() => window.location.href = "/parent-login"}
            className="text-pink-500 hover:underline font-bold"
          >
            Login Here
          </button>
        </p>
      </div>
    </div>
  );
};

export default ParentRegistration;



