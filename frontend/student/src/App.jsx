import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ConfigProvider } from "antd";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import Dashboard from "./pages/Dashboard";
import Assessment from "./pages/Assessment";
import AssessmentList from "./pages/AssessmentList";
import PreAssessment from "./pages/PreAssessment";
import PreAssessmentResult from "./pages/PreAssessmentResult";
import Results from "./pages/Results";
import Profile from "./pages/Profile";
import "./App.css";

function App() {
  return (
    <Router>
      <ConfigProvider>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/pre-assessment" element={<PreAssessment />} />
          <Route path="/pre-assessment/result/:resultId" element={<PreAssessmentResult />} />
          <Route path="/results" element={<Results />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/assessment" element={<AssessmentList />} />
          <Route path="/assessment/:id" element={<Assessment />} />
        </Routes>
      </ConfigProvider>
    </Router>
  );
}

export default App;
