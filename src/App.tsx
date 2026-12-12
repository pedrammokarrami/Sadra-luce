import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { LanguageProvider } from './i18n/LanguageContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { LanguageToggleBar } from './components/LanguageToggleBar';
import { WhatsAppConciergeFab } from './components/WhatsAppConciergeFab';
import { HomePage } from './pages/HomePage';
import { VillaPage } from './pages/VillaPage';
import { ExperiencesPage } from './pages/ExperiencesPage';
import { IslandPage } from './pages/IslandPage';
import { WellnessPage } from './pages/WellnessPage';
import { GalleryPage } from './pages/GalleryPage';
import { ReservationPage } from './pages/ReservationPage';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [pathname, hash]);
  return null;
}

function AppShell() {
  const location = useLocation();
  const isHomeOrVilla = location.pathname === '/' || location.pathname === '/villa';

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4EE] text-[#1E2022]">
      <ScrollToTop />
      <Navbar transparentOnHero={isHomeOrVilla} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/villa" element={<VillaPage />} />
          <Route path="/experiences" element={<ExperiencesPage />} />
          <Route path="/island" element={<IslandPage />} />
          <Route path="/wellness" element={<WellnessPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/reserve" element={<ReservationPage />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>

      <Footer />
      <LanguageToggleBar />
      <WhatsAppConciergeFab />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppShell />
      </BrowserRouter>
    </LanguageProvider>
  );
}
