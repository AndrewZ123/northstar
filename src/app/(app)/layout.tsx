import { Sidebar } from '@/components/layout/sidebar';
import { MobileNav } from '@/components/layout/mobile-nav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface-1">
      <Sidebar />
      <MobileNav />
      <main className="lg:pl-56">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 pb-20 lg:pb-6">
          {children}
        </div>
      </main>
    </div>
  );
}