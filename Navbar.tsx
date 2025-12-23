import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { UserProfile } from '../types';

interface NavbarProps {
  profile: UserProfile | null;
}

const Navbar: React.FC<NavbarProps> = ({ profile }) => {
  const isIndia = profile?.country === 'India';
  const currencySymbol = isIndia ? '₹' : '$';
  const displayBalance = isIndia ? (profile?.balance || 0) * 80 : (profile?.balance || 0);

  const navItemClass = ({ isActive }: { isActive: boolean }) => 
    `px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${
      isActive ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'
    }`;

  return (
    <nav className="bg-white/80 backdrop-blur-xl sticky top-0 z-50 border-b border-slate-100">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="bg-slate-900 w-10 h-10 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-slate-200 group-hover:scale-110 transition-transform">
            <i className="fas fa-coins text-sm"></i>
          </div>
          <span className="text-2xl font-black text-slate-900 tracking-tighter">AdCash</span>
        </Link>

        <div className="hidden md:flex items-center space-x-1 bg-slate-50 p-1.5 rounded-2xl">
          <NavLink to="/" className={navItemClass}>Dashboard</NavLink>
          <NavLink to="/ads" className={navItemClass}>Terminal</NavLink>
          <NavLink to="/profile" className={navItemClass}>Profile</NavLink>
        </div>

        <div className="flex items-center space-x-5">
          <div className="hidden sm:flex flex-col items-end">
            <span className="text-[9px] text-slate-400 font-black uppercase tracking-[0.2em]">Portfolio</span>
            <span className="text-base font-black text-slate-900">
              {currencySymbol}{displayBalance.toFixed(2)}
            </span>
          </div>
          <Link to="/profile" className="w-12 h-12 bg-slate-100 border-2 border-white rounded-[1.2rem] flex items-center justify-center text-slate-900 font-black text-lg cursor-pointer hover:ring-4 hover:ring-slate-50 transition-all shadow-sm">
            {profile?.displayName?.charAt(0) || 'U'}
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;