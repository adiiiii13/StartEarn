import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, User, LogOut, Settings, ChevronDown, Search } from 'lucide-react';
import NotificationDropdown from './NotificationDropdown';
import { useSound } from '../lib/soundUtils';
import { collection, endAt, getDocs, limit, orderBy, query, startAt } from 'firebase/firestore';
import { db } from '../lib/firebase';

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isExploreMenuOpen, setIsExploreMenuOpen] = useState(false);
  const [isExploreMobileOpen, setIsExploreMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { playClick } = useSound();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const mobileSearchInputRef = useRef<HTMLInputElement | null>(null);
  const [searchResults, setSearchResults] = useState<UserRecord[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [mobileSearchResults, setMobileSearchResults] = useState<UserRecord[]>([]);
  const [isMobileSearching, setIsMobileSearching] = useState(false);

  interface UserRecord {
    id: string;
    full_name: string;
    email: string;
    role: 'employee' | 'recruiter';
    avatar_url?: string;
  }

  const handleLogout = async () => {
    playClick();
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Helper to check if a path is active
  const isActive = (path: string): boolean => {
    if (path === '/dashboard') {
      return (
        location.pathname === '/dashboard' ||
        location.pathname === '/employee-dashboard' ||
        location.pathname === '/recruiter-dashboard'
      );
    }
    return location.pathname === path;
  };

  const isExploreActive = (): boolean => {
    return (
      isActive('/explore-ideas') ||
      isActive('/explore-ai-tools') ||
      isActive('/rate-us')
    );
  };

  const handleMenuToggle = () => {
    playClick();
    setIsMenuOpen(!isMenuOpen);
  };

  const handleNavLinkClick = () => {
    playClick();
    setIsMenuOpen(false);
    setIsSearchOpen(false);
    setIsMobileSearchOpen(false);
  };

  const handleSearchToggle = () => {
    playClick();
    setIsSearchOpen((prev) => {
      const next = !prev;
      if (!prev) {
        setTimeout(() => searchInputRef.current?.focus(), 0);
      }
      return next;
    });
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsSearchOpen(false);
    }
    if (e.key === 'Enter') {
      // If exactly one result, navigate directly
      if (searchResults.length === 1) {
        const only = searchResults[0];
        navigate(`/user/${only.id}`);
        setIsSearchOpen(false);
      }
    }
  };

  const handleMobileSearchToggle = () => {
    playClick();
    setIsMobileSearchOpen((prev) => {
      const next = !prev;
      if (!prev) {
        setTimeout(() => mobileSearchInputRef.current?.focus(), 0);
      }
      return next;
    });
  };

  const handleMobileSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setIsMobileSearchOpen(false);
    }
    if (e.key === 'Enter') {
      if (mobileSearchResults.length === 1) {
        const only = mobileSearchResults[0];
        navigate(`/user/${only.id}`);
        setIsMobileSearchOpen(false);
        setIsMenuOpen(false);
      }
    }
  };

  // Desktop search effect (debounced)
  useEffect(() => {
    const term = searchQuery.trim();
    if (!isSearchOpen || term.length < 2) {
      setSearchResults([]);
      return;
    }
    let cancelled = false;
    setIsSearching(true);
    const t = setTimeout(async () => {
      try {
        const usersRef = collection(db, 'users');
        const q = query(
          usersRef,
          orderBy('full_name'),
          startAt(term),
          endAt(term + '\uf8ff'),
          limit(5)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const results: UserRecord[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserRecord, 'id'>) }));
        setSearchResults(results);
      } catch (err) {
        console.error('Search error:', err);
        setSearchResults([]);
      } finally {
        if (!cancelled) setIsSearching(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [searchQuery, isSearchOpen]);

  // Mobile search effect (debounced)
  useEffect(() => {
    const term = mobileSearchQuery.trim();
    if (!isMobileSearchOpen || term.length < 2) {
      setMobileSearchResults([]);
      return;
    }
    let cancelled = false;
    setIsMobileSearching(true);
    const t = setTimeout(async () => {
      try {
        const usersRef = collection(db, 'users');
        const q = query(
          usersRef,
          orderBy('full_name'),
          startAt(term),
          endAt(term + '\uf8ff'),
          limit(5)
        );
        const snap = await getDocs(q);
        if (cancelled) return;
        const results: UserRecord[] = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UserRecord, 'id'>) }));
        setMobileSearchResults(results);
      } catch (err) {
        console.error('Mobile search error:', err);
        setMobileSearchResults([]);
      } finally {
        if (!cancelled) setIsMobileSearching(false);
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [mobileSearchQuery, isMobileSearchOpen]);

  return (
    <nav className="bg-white shadow-lg border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link
              to="/"
              onClick={() => playClick()}
              className="flex items-center space-x-2 text-2xl font-bold text-blue-600 hover:text-blue-700 transition-colors duration-200"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span>StartEarn</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4 lg:space-x-8">
            <Link
              to="/"
              onClick={() => playClick()}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${isActive('/') ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
            >
              Home
            </Link>
            {/* Explore Dropdown (Desktop) */}
            <div className="relative">
              <button
                onClick={() => { playClick(); setIsExploreMenuOpen(prev => !prev); }}
                className={`inline-flex items-center px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${isExploreActive() ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
              >
                <span className="mr-1">Explore</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${isExploreMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {isExploreMenuOpen && (
                <div className="absolute left-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                  <Link
                    to="/explore-ideas"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsExploreMenuOpen(false)}
                  >
                    Explore Ideas
                  </Link>
                  <Link
                    to="/explore-ai-tools"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsExploreMenuOpen(false)}
                  >
                    Explore AI Tools
                  </Link>
                  <Link
                    to="/rate-us"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsExploreMenuOpen(false)}
                  >
                    Rate Us
                  </Link>
                </div>
              )}
            </div>
            {/* Desktop Search (expand on click) */}
            <div className="hidden md:flex items-center relative">
              <div
                className={`flex items-center bg-gray-100 rounded-full transition-all duration-300 overflow-hidden ${isSearchOpen ? 'w-64 pl-1 pr-2' : 'w-9 pl-0 pr-0'}`}
              >
                <button
                  onClick={handleSearchToggle}
                  className="p-2 text-gray-600 hover:text-blue-600"
                  aria-label="Toggle search"
                  aria-expanded={isSearchOpen}
                >
                  <Search className="w-5 h-5" />
                </button>
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search..."
                  disabled={!isSearchOpen}
                  className={`bg-transparent outline-none ml-1 text-sm text-gray-700 placeholder:text-gray-400 ${isSearchOpen ? 'opacity-100 w-full py-1' : 'opacity-0 w-0'} transition-all duration-300`}
                />
              </div>
              {/* Desktop search results */}
              {isSearchOpen && searchQuery.trim().length >= 2 && (
                <div className="absolute top-10 right-0 w-80 bg-white border border-gray-200 rounded-md shadow-lg z-50">
                  {isSearching ? (
                    <div className="px-4 py-3 text-sm text-gray-500">Searching...</div>
                  ) : searchResults.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-gray-500">No users found</div>
                  ) : (
                    <ul className="py-1">
                      {searchResults.map((u) => (
                        <li key={u.id}>
                          <Link
                            to={`/user/${u.id}`}
                            onClick={() => {
                              playClick();
                              setIsSearchOpen(false);
                              setSearchQuery('');
                            }}
                            className="flex items-center px-4 py-2 hover:bg-gray-50"
                          >
                            <img
                              src={u.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.email}`}
                              alt={u.full_name}
                              className="w-8 h-8 rounded-full border border-gray-200 mr-3"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-gray-900 truncate">{u.full_name}</div>
                              <div className="text-xs text-gray-500 truncate">{u.email}</div>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => playClick()}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${isActive('/dashboard') ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/chat"
                  onClick={() => playClick()}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${isActive('/chat') ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
                >
                  Messages
                </Link>
                {/* Notification Dropdown */}
                <NotificationDropdown />
                {/* Join Pro button - positioned next to notification */}
                <Link
                  to="/pricing"
                  onClick={() => playClick()}
                  className="inline-flex items-center px-4 py-2 rounded-md text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors duration-200"
                >
                  Join Pro
                </Link>
                {/* Profile Menu */}
                <div className="relative">
                  <button
                    onClick={() => { playClick(); setIsProfileMenuOpen(prev => !prev); }}
                    className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors duration-200"
                  >
                    <img
                      src={user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`}
                      alt="Profile"
                      className="w-8 h-8 rounded-full border-2 border-gray-200"
                    />
                    <span className="text-sm font-medium">{user.full_name}</span>
                  </button>

                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                      <Link
                        to="/profile"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <User className="w-4 h-4 mr-3" />
                        Profile
                      </Link>
                      <Link
                        to="/settings"
                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsProfileMenuOpen(false)}
                      >
                        <Settings className="w-4 h-4 mr-3" />
                        Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <Link
                to="/auth"
                onClick={() => playClick()}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-200"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={handleMenuToggle}
              className="text-gray-700 hover:text-blue-600 transition-colors duration-200"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-2 pt-2 pb-3 space-y-1">
                <Link
                  to="/pricing"
                  className="block px-3 py-2 rounded-md text-base font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-200"
                  onClick={handleNavLinkClick}
                >
                  Join Pro
                </Link>
            <Link
              to="/"
              className={`block px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${isActive('/') ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
              onClick={handleNavLinkClick}
            >
              Home
            </Link>
            {/* Mobile Search (expand on click) */}
            <button
              onClick={handleMobileSearchToggle}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${isMobileSearchOpen ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
              aria-expanded={isMobileSearchOpen}
              aria-label="Toggle search"
            >
              <span className="flex items-center">
                <Search className="w-5 h-5 mr-2" />
                Search
              </span>
              <ChevronDown className={`w-5 h-5 transition-transform ${isMobileSearchOpen ? 'rotate-180' : ''}`} />
            </button>
            {isMobileSearchOpen && (
              <div className="px-3 space-y-2">
                <div className="flex items-center bg-gray-100 rounded-full px-3 py-2">
                  <Search className="w-5 h-5 text-gray-500" />
                  <input
                    ref={mobileSearchInputRef}
                    type="text"
                    value={mobileSearchQuery}
                    onChange={(e) => setMobileSearchQuery(e.target.value)}
                    onKeyDown={handleMobileSearchKeyDown}
                    placeholder="Search..."
                    className="bg-transparent outline-none ml-2 text-base text-gray-700 placeholder:text-gray-400 w-full"
                  />
                </div>
                {/* Mobile search results */}
                <div className="bg-white border border-gray-200 rounded-md shadow-sm">
                  {isMobileSearching ? (
                    <div className="px-4 py-3 text-sm text-gray-500">Searching...</div>
                  ) : mobileSearchResults.length === 0 && mobileSearchQuery.trim().length >= 2 ? (
                    <div className="px-4 py-3 text-sm text-gray-500">No users found</div>
                  ) : (
                    <ul className="py-1">
                      {mobileSearchResults.map((u) => (
                        <li key={u.id}>
                          <Link
                            to={`/user/${u.id}`}
                            onClick={() => {
                              playClick();
                              setIsMobileSearchOpen(false);
                              setIsMenuOpen(false);
                              setMobileSearchQuery('');
                            }}
                            className="flex items-center px-4 py-2 hover:bg-gray-50"
                          >
                            <img
                              src={u.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.email}`}
                              alt={u.full_name}
                              className="w-8 h-8 rounded-full border border-gray-200 mr-3"
                            />
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-gray-900 truncate">{u.full_name}</div>
                              <div className="text-xs text-gray-500 truncate">{u.email}</div>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
            {/* Explore Group (Mobile) */}
            <button
              onClick={() => { playClick(); setIsExploreMobileOpen(prev => !prev); }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${isExploreActive() ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
            >
              <span>Explore</span>
              <ChevronDown className={`w-5 h-5 transition-transform ${isExploreMobileOpen ? 'rotate-180' : ''}`} />
            </button>
            {isExploreMobileOpen && (
              <div className="ml-4 space-y-1">
                <Link
                  to="/explore-ideas"
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${isActive('/explore-ideas') ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
                  onClick={handleNavLinkClick}
                >
                  Explore Ideas
                </Link>
                <Link
                  to="/explore-ai-tools"
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${isActive('/explore-ai-tools') ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
                  onClick={handleNavLinkClick}
                >
                  Explore AI Tools
                </Link>
                <Link
                  to="/rate-us"
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${isActive('/rate-us') ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
                  onClick={handleNavLinkClick}
                >
                  Rate Us
                </Link>
              </div>
            )}
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${isActive('/dashboard') ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
                  onClick={handleNavLinkClick}
                >
                  Dashboard
                </Link>
                <Link
                  to="/chat"
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${isActive('/chat') ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
                  onClick={handleNavLinkClick}
                >
                  Messages
                </Link>
                <Link
                  to="/profile"
                  className={`block px-3 py-2 rounded-md text-base font-medium transition-all duration-300 ${isActive('/profile') ? 'ring-2 ring-blue-500 bg-blue-50 text-blue-700 font-bold' : 'text-gray-700 hover:text-blue-600'}`}
                  onClick={handleNavLinkClick}
                >
                  Profile
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-3 py-2 text-gray-700 hover:text-blue-600 rounded-md text-base font-medium"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className="block px-3 py-2 text-gray-700 hover:text-blue-600 rounded-md text-base font-medium"
                onClick={handleNavLinkClick}
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}