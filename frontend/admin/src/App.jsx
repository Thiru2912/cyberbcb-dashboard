import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Login from "./pages/Login";
import Signup from "./pages/Signup";
import VerifyOtp from "./pages/VerifyOtp";

import Dashboard from "./pages/admin/DashBoard";
import Employers from "./pages/admin/Employers";
import Students from "./pages/admin/Students";

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-right" />
      <Routes>

        {/* Public */}
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/verify-otp" element={<VerifyOtp />} />

        {/* Admin */}
        <Route path="/admin" element={<Dashboard />} />
        <Route path="/admin/employers" element={<Employers />} />
        <Route path="/admin/students" element={<Students />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
