import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  FileText, 
  Plus, 
  BarChart3, 
  Home,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUIStore } from '@/store/uiStore';
import { cn } from '@/lib/utils';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: Home },
  { name: 'All Quotations', href: '/quotations', icon: FileText },
  { name: 'New Quotation', href: '/quotations/new', icon: Plus },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
];

export default function Sidebar() {
  const location = useLocation();
  const { isMobileMenuOpen, setMobileMenuOpen } = useUIStore();

  const isActive = (path: string) => {
    const currentPath = location.pathname;
    
    // Handle dashboard
    if (path === '/dashboard') {
      return currentPath === '/' || currentPath === '/dashboard';
    }
    
    // Handle exact matches first (most specific)
    if (currentPath === path) {
      return true;
    }
    
    // Handle special cases for quotations
    if (path === '/quotations/new') {
      return currentPath === '/quotations/new';
    }
    
    if (path === '/quotations') {
      // Only match /quotations exactly, not /quotations/new or /quotations/:id/edit
      return currentPath === '/quotations' || 
             (currentPath.startsWith('/quotations/') && 
              !currentPath.startsWith('/quotations/new') && 
              !currentPath.includes('/edit'));
    }
    
    // Handle analytics
    if (path === '/analytics') {
      return currentPath === '/analytics';
    }
    
    // Default: exact match only
    return currentPath === path;
  };

  const handleLinkClick = () => {
    setMobileMenuOpen(false);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-64 transform border-r bg-background transition-transform duration-200 ease-in-out md:static md:translate-x-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Mobile Header */}
          <div className="flex h-16 items-center justify-between border-b px-4 md:hidden">
            <Link to="/" className="flex items-center space-x-2" onClick={handleLinkClick}>
              <div className="custiv-brand text-lg">
                CUSTIV
              </div>
            </Link>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-1 p-4">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={handleLinkClick}
                  className={cn(
                    "flex items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                  )}
                >
                  <Icon className="mr-3 h-4 w-4" />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="border-t p-4">
            <p className="text-xs text-muted-foreground">
              Custiv Quotation System
              <br />
              v1.0.0
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}