import React from "react";
import { useNavigate } from "react-router-dom";

const AccountSelection = () => {
  const navigate = useNavigate();

  return (
<div className="min-h-screen flex flex-col lg:flex-row bg-gray-50">
      {/* Left Section: Image (Hidden on smaller screens) */}
    <div className="lg:w-1/2 w-full h-screen hidden lg:flex items-center justify-center">
    <img
        src="https://cdn.pixabay.com/photo/2023/09/11/19/57/ai-generated-8247500_1280.png" // Replace with your image URL
        alt="Teacher Illustration"
        className="w-full h-full object-cover"
    />
    </div>
          
       

      {/* Right Section: Buttons */}
      <div className="lg:w-1/2 w-full flex flex-col justify-center px-8 lg:px-16 py-12 lg:py-0">
        <h1 className="text-4xl font-extrabold text-gray-800 mb-6 text-center lg:text-left">
          Welcome to Edulum!
        </h1>
        <p className="text-lg text-gray-600 mb-10 text-center lg:text-left">
          Select an account type to get started.
        </p>

        {/* Buttons */}
        <div className="space-y-6">
          {/* Teacher Account */}
          <button
            onClick={() => navigate("/teacher-login")}
            className="w-full flex items-center justify-between p-5 bg-gradient-to-r from-yellow-400 to-yellow-500 text-white rounded-lg shadow-lg hover:shadow-2xl transform hover:scale-105 transition"
          >
            <div className="text-left">
              <span className="font-bold text-lg">Teacher Account</span>
              <p className="text-sm text-yellow-100">
                I'm an educator 
              </p>
            </div>
            <span className="text-2xl">&rarr;</span>
          </button>

          {/* Student Account */}
          <button
            onClick={() => navigate("/student-login")}
            className="w-full flex items-center justify-between p-5 bg-gradient-to-r from-blue-400 to-blue-500 text-white rounded-lg shadow-lg hover:shadow-2xl transform hover:scale-105 transition"
          >
            <div className="text-left">
              <span className="font-bold text-lg">Student Account</span>
              <p className="text-sm text-blue-100">I'm a student</p>
            </div>
            <span className="text-2xl">&rarr;</span>
          </button>

          {/* Parent Account */}
          <button
            onClick={() => navigate("/parent-login")}
            className="w-full flex items-center justify-between p-5 bg-gradient-to-r from-pink-400 to-pink-500 text-white rounded-lg shadow-lg hover:shadow-2xl transform hover:scale-105 transition"
          >
            <div className="text-left">
              <span className="font-bold text-lg">Parent Account</span>
              <p className="text-sm text-pink-100">I'm a family member</p>
            </div>
            <span className="text-2xl">&rarr;</span>
          </button>
        </div>

        {/* Footer */}
        <p className="text-xs text-gray-500 mt-10 text-center">
          By signing in, you agree to our{" "}
          <span className="text-blue-600 underline cursor-pointer">
            Privacy Policy
          </span>
          ,{" "}
          <span className="text-blue-600 underline cursor-pointer">
            Terms of Service
          </span>
          , and{" "}
          <span className="text-blue-600 underline cursor-pointer">
            Cookie Policy
          </span>
          .
        </p>
      </div>
    </div>
  );
};

export default AccountSelection;
