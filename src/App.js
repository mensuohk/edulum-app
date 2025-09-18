import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Homepage from "./pages/Homepage";
import SelectAccount from "./pages/SelectAccount";
import TeacherLoginPage from "./pages/TeacherLoginPage";
import TeacherDashboard from "./pages/TeacherDashboard";
import ChatPage from "./pages/ChatPage";
import ParentLogin from "./pages/ParentLogin";
import ParentRegistration from "./pages/ParentRegistration";
import ParentDashboard from "./pages/ParentDashboard"; 
import Overview from "./pages/Overview"; 
import Performance from "./pages/Performance";
import Attendance from "./pages/Attendance";
import TopUp from "./pages/TopUp";
import Messages from "./pages/Messages";
import UpdatePassword from "./pages/UpdatePassword";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/select-account" element={<SelectAccount />} />
        <Route path="/teacher-login" element={<TeacherLoginPage />} />
        <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
        <Route path="/chat/:chatWithEmail" element={<ChatPage />} />
        <Route path="/parent-login" element={<ParentLogin />} />
        <Route path="/parent-register" element={<ParentRegistration />} />

        {/* Parent Dashboard with Default Redirect */}
        <Route path="/parent-dashboard" element={<ParentDashboard />}>
          <Route index element={<Navigate to="overview" replace />} />
          <Route path="overview" element={<Overview />} />
          <Route path="performance" element={<Performance />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="topup" element={<TopUp />} />
          <Route path="messages" element={<Messages />} />
          <Route path="update-password" element={<UpdatePassword />} />
        </Route>

        <Route path="*" element={<div>404 - Page Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
