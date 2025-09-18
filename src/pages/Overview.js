import React, { useState, useEffect } from "react";
import axios from "axios";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";

const Overview = () => {
  const [profile, setProfile] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [attendance, setAttendance] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    // Fetch data concurrently (adjust endpoints as needed)
    const fetchData = async () => {
      try {
        const [profileRes, performanceRes, attendanceRes, notificationsRes] = await Promise.all([
          axios.get("http://localhost:3000/parentProfile/profile", { headers: { Authorization: `Bearer ${token}` } }),
          axios.get("http://localhost:3000/parent/performance-summary", { headers: { Authorization: `Bearer ${token}` } }),
          axios.get("http://localhost:3000/parent/attendance", { headers: { Authorization: `Bearer ${token}` } }),
          axios.get("http://localhost:3000/parent/notifications", { headers: { Authorization: `Bearer ${token}` } })
        ]);

        setProfile(profileRes.data.profile);
        setPerformance(performanceRes.data);
        setAttendance(attendanceRes.data);
        setNotifications(notificationsRes.data.notifications || []);
      } catch (error) {
        console.error("Error fetching overview data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  // Use dummy performance data if API is not available
  const performanceData = performance?.results || [
    { subject: "Mathematics", marks: 80 },
    { subject: "English", marks: 75 },
    { subject: "Science", marks: 85 },
  ];

  const studentName = profile?.studentName || "Student";

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Professional Header */}
        <header className="bg-white rounded-xl shadow-md p-6 mb-8 border-b border-gray-200">
          <h1 className="text-4xl font-bold text-gray-800">EduApp Performance Report</h1>
          <p className="text-lg text-gray-600 mt-2">
            Student: <span className="font-semibold">{studentName}</span> | Semester: <span className="font-semibold">Current</span>
          </p>
          <p className="text-sm text-gray-500">Date: {new Date().toLocaleDateString()}</p>
        </header>

        {/* Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {/* Performance Card */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-semibold text-blue-600 mb-4">Performance</h2>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={performanceData}>
                <XAxis dataKey="subject" stroke="#333" />
                <YAxis stroke="#333" />
                <Tooltip />
                <Legend />
                <Bar dataKey="marks" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Attendance Card */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-semibold text-green-600 mb-4">Attendance</h2>
            {attendance ? (
              <div>
                <p className="text-gray-700">
                  Present: <span className="font-bold">{attendance.present}</span> / {attendance.total} days
                </p>
                <p className="text-gray-700 mt-2">
                  Percentage:{" "}
                  <span className="font-bold">
                    {((attendance.present / attendance.total) * 100).toFixed(2)}%
                  </span>
                </p>
              </div>
            ) : (
              <p className="text-gray-500">No attendance data available.</p>
            )}
          </div>

          {/* Notifications Card */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-2xl font-semibold text-yellow-600 mb-4">Notifications</h2>
            <ul className="space-y-3 overflow-y-auto max-h-60">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <li
                    key={notification.id}
                    className="p-3 bg-gray-50 rounded-md hover:bg-gray-100 transition"
                  >
                    <p className="text-gray-700">{notification.title}</p>
                    <p className="text-gray-500 text-sm mt-1">
                      {new Date(notification.timestamp).toLocaleString()}
                    </p>
                  </li>
                ))
              ) : (
                <p className="text-gray-500">No new notifications.</p>
              )}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t mt-8 pt-4">
          <p className="text-center text-sm text-gray-500">
            © {new Date().getFullYear()} EduApp. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
};

export default Overview;
