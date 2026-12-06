import { useEffect, useState } from 'react';
import Navbar from '@/components/Navbar';
import TopBar from '@/components/TopBar';
import Hero from '@/components/Hero';
import TrustBar from '@/components/TrustBar';
import About from '@/components/About';
import Programs from '@/components/Programs';
import Coaches from '@/components/Coaches';
import Gallery from '@/components/Gallery';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import AIChatbot from '@/components/AIChatbot';
import AdminGallery from '@/components/AdminGallery';
import { useReveal } from '@/hooks/useReveal';
import { SettingsProvider } from '@/lib/settings';

const ADMIN_PATH = '/admin-gallery';

function Site() {
  useReveal();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-ink-950 text-ink-100 font-sans">
      <div className="sticky top-0 z-[60]">
        <TopBar collapsed={scrolled} />
        <Navbar scrolled={scrolled} />
      </div>
      <main>
        <Hero />
        <TrustBar />
        <About />
        <Programs />
        <Coaches />
        <Gallery />
        <Contact />
      </main>
      <Footer />
      <AIChatbot />
    </div>
  );
}

function App() {
  const isAdminRoute = window.location.pathname === ADMIN_PATH;

  if (isAdminRoute) {
    return <AdminGallery />;
  }

  return (
    <SettingsProvider>
      <Site />
    </SettingsProvider>
  );
}

export default App;
