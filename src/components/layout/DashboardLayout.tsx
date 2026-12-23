import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar, SidebarContent } from './Sidebar';
import { Header } from './Header';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  // Al navegar, cerrar el menú móvil
  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <div className="flex h-screen bg-geo-dark overflow-hidden">
      <Sidebar />
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="p-0 w-64 max-w-[85vw] bg-geo-gray border-geo-gray-light">
          <SheetTitle className="sr-only">Menú de navegación</SheetTitle>
          <SheetDescription className="sr-only">Secciones de GeoEntry</SheetDescription>
          <SidebarContent onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setMenuOpen(true)} />
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
