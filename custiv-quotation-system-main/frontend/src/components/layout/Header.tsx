import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, Bell, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUIStore } from '@/store/uiStore';

export default function Header() {
  const location = useLocation();
  const { toggleMobileMenu } = useUIStore();

  const isActive = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="sm"
          className="mr-2 md:hidden"
          onClick={toggleMobileMenu}
        >
          <Menu className="h-5 w-5" />
        </Button>

        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2 mr-6">
          <div className="custiv-brand text-lg">
            CUSTIV
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          <Link
            to="/quotations"
            className={`transition-colors hover:text-foreground/80 ${
              isActive('/quotations') ? 'text-foreground' : 'text-foreground/60'
            }`}
          >
            Quotations
          </Link>
          <Link
            to="/dashboard"
            className={`transition-colors hover:text-foreground/80 ${
              isActive('/dashboard') ? 'text-foreground' : 'text-foreground/60'
            }`}
          >
            Dashboard
          </Link>
        </nav>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Search - Hidden on mobile */}
        <div className="hidden md:flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search quotations..."
              className="w-[200px] lg:w-[300px] pl-8"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2 ml-4">
          <Button variant="ghost" size="sm">
            <Bell className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <User className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
