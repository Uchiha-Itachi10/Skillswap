"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import api from "../lib/api";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("skillswap_user");
      if (stored) setUser(JSON.parse(stored));
    }
  }, []);

  const handleLogout = () => {
    api.logout();
    setUser(null);
    window.location.href = "/";
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">SS</span>
            </div>
            <span className="text-xl font-bold text-gray-900">
              Skill<span className="text-primary-600">Swap</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/skills"
              className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
            >
              Browse Skills
            </Link>
            {user ? (
              <>
                <Link
                  href="/transactions"
                  className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
                >
                  My Transactions
                </Link>
                <Link
                  href={`/profile/${user._id}`}
                  className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
                >
                  Profile
                </Link>
                <button onClick={handleLogout} className="btn-secondary text-sm">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="btn-secondary text-sm">
                  Log In
                </Link>
                <Link href="/auth/register" className="btn-primary text-sm">
                  Sign Up
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden p-2"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Nav */}
        {menuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <Link href="/skills" className="block py-2 text-gray-600 hover:text-gray-900">
              Browse Skills
            </Link>
            {user ? (
              <>
                <Link href="/transactions" className="block py-2 text-gray-600">My Transactions</Link>
                <Link href={`/profile/${user._id}`} className="block py-2 text-gray-600">Profile</Link>
                <button onClick={handleLogout} className="block py-2 text-red-600">Logout</button>
              </>
            ) : (
              <>
                <Link href="/auth/login" className="block py-2 text-gray-600">Log In</Link>
                <Link href="/auth/register" className="block py-2 text-primary-600 font-medium">Sign Up</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
