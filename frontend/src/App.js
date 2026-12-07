import "@/App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/context/AuthContext";
import Layout, { ScrollToTop } from "@/components/Layout";

import Home from "@/pages/Home";
import About from "@/pages/About";
import CertHub from "@/pages/CertHub";
import CertificationGuide from "@/pages/CertificationGuide";
import Blog from "@/pages/Blog";
import Article from "@/pages/Article";
import VideosPortal from "@/pages/VideosPortal";
import VideoDetail from "@/pages/VideoDetail";
import Faqs from "@/pages/Faqs";
import Contact from "@/pages/Contact";
import Tools from "@/pages/Tools";
import Admin from "@/pages/Admin";
import Login from "@/pages/Login";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Admin + auth (no public layout) */}
          <Route path="/admin" element={<Admin />} />
          <Route path="/login" element={<Login />} />

          {/* Public site */}
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/inicio" element={<Layout><Home /></Layout>} />
          <Route path="/sobre-mi" element={<Layout><About /></Layout>} />
          <Route path="/certificado-de-google" element={<Layout><CertHub /></Layout>} />
          <Route path="/recursos-gratis" element={<Layout><CertHub /></Layout>} />
          <Route path="/recursos-gratis/:slug" element={<Layout><CertificationGuide /></Layout>} />
          <Route path="/herramientas" element={<Layout><Tools /></Layout>} />
          <Route path="/blog" element={<Layout><Blog /></Layout>} />
          <Route path="/portal-videos" element={<Layout><VideosPortal /></Layout>} />
          <Route path="/videos/:slug" element={<Layout><VideoDetail /></Layout>} />
          <Route path="/preguntas-frecuentes" element={<Layout><Faqs /></Layout>} />
          <Route path="/contacto" element={<Layout><Contact /></Layout>} />

          {/* Blog articles live at root */}
          <Route path="/:slug" element={<Layout><Article /></Layout>} />
        </Routes>
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
