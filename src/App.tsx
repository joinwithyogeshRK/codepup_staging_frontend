import "./App.css";
import Index from "./pages/Landing/Index";
import ChatPage from "./pages/ChatPage/ChatPage";
import { ToastProvider } from "./helper/Toast";

import { BrowserRouter, Routes, Route } from "react-router-dom";

import HackathonShowcase from "./components/HackathonShowcase";
import ProjectGallery from "./components/ProjectGallery";
import IndividualPost from "./components/HackathonPost";
import UserDashboard from "./components/UserDashboard";


import NotFoundPage from "./pages/NotFoundPage";
import PrivacyPolicy from "./pages/Privacy/PrivacyPolicy";
import TermsOfService from "./pages/Terms/TermsOfService";
import ScrollToTop from "./components/ScrollToTop";
import PlatformRules from "./pages/PlatformRules/PlatformRules";

import LandingPage from "./pages/LandingPage/LandingPage";

function App() {
  return (
    <>
      <ToastProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/home" element={<Index />} />
            <Route path="/" element={<LandingPage/>} />
            <Route path="/chatPage/:projectId" element={<ChatPage />} />
            <Route path="/hackathon" element={<HackathonShowcase />} />

            {/* <Route path="/hackathon" element={<HackathonOverComponent/>} /> */}
            <Route path="/submit" element={<HackathonShowcase />} />
            <Route path="/gallery" element={<ProjectGallery />} />
            <Route path="/project/:id" element={<IndividualPost />} />
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms-of-service" element={<TermsOfService />} />
            <Route path="/platform-rules" element={<PlatformRules/>}/>

            {/* Not Found */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </>
  );
}

export default App;
