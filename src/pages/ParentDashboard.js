import React, { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  FaHome,
  FaChartLine,
  FaUser,
  FaCreditCard,
  FaEnvelope,
  FaSignOutAlt,
} from "react-icons/fa";

const ParentDashboard = () => {
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/parent-login");
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <aside
        className={`${
          isHovered ? "w-64" : "w-20"
        } bg-blue-600 text-white flex flex-col transition-all duration-300`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Logo Section */}
        <div className="p-4 flex items-center justify-center">
          {isHovered ? (
            <h1 className="text-xl font-bold">Dashboard</h1>
          ) : (
            <span className="text-3xl font-bold">D</span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1">
          <ul className="space-y-2 p-4">
            <li>
              <NavLink
                to="/parent-dashboard/overview"
                className={({ isActive }) =>
                  `flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-blue-500 transition ${
                    isActive ? "bg-blue-700" : ""
                  }`
                }
              >
                <FaHome className="text-lg" />
                {isHovered && <span>Overview</span>}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/parent-dashboard/performance"
                className={({ isActive }) =>
                  `flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-blue-500 transition ${
                    isActive ? "bg-blue-700" : ""
                  }`
                }
              >
                <FaChartLine className="text-lg" />
                {isHovered && <span>Performance</span>}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/parent-dashboard/attendance"
                className={({ isActive }) =>
                  `flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-blue-500 transition ${
                    isActive ? "bg-blue-700" : ""
                  }`
                }
              >
                <FaUser className="text-lg" />
                {isHovered && <span>Attendance</span>}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/parent-dashboard/topup"
                className={({ isActive }) =>
                  `flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-blue-500 transition ${
                    isActive ? "bg-blue-700" : ""
                  }`
                }
              >
                <FaCreditCard className="text-lg" />
                {isHovered && <span>Student Card Top-Up</span>}
              </NavLink>
            </li>
            <li>
              <NavLink
                to="/parent-dashboard/messages"
                className={({ isActive }) =>
                  `flex items-center gap-4 py-2 px-4 rounded-lg hover:bg-blue-500 transition ${
                    isActive ? "bg-blue-700" : ""
                  }`
                }
              >
                <FaEnvelope className="text-lg" />
                {isHovered && <span>Messages</span>}
              </NavLink>
            </li>
          </ul>
        </nav>

        {/* Logout */}
        <div className="p-4">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-4 py-2 px-4 bg-red-500 hover:bg-red-600 rounded-lg transition"
          >
            <FaSignOutAlt className="text-lg" />
            {isHovered && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default ParentDashboard;
