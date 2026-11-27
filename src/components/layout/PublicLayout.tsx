import { Outlet } from 'react-router-dom';
import { DemoModeBanner } from '@/components/common/DemoModeBanner';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ChatBot } from '@/components/common/ChatBot';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-warm-white text-charcoal">
      <DemoModeBanner />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ChatBot />
    </div>
  );
}

