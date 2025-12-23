import React, { useState, useEffect } from 'react';
import { UserProfile } from '../types';

interface DashboardProps {
  profile: UserProfile | null;
}

const Dashboard: React.FC<DashboardProps> = ({ profile }) => {
  const watchedCount = profile?.totalWatched || 0;
  const isIndia = profile?.country === 'India';
  const currencySymbol = isIndia ? '₹' : '$';
  const conversionRate = isIndia ? 80 : 1;

  const [tickerData, setTickerData] = useState({ name: "Rahul S.", amount: 1450, time: "just now", icon: "fa-user-ninja" });
  const [animate, setAnimate] = useState(true);

  const fakeNames = ["Amit Kumar", "Priya Sharma", "Suresh Raina", "Neha Gupta", "Vikram Das", "Anjali Patel"];
  const icons = ["fa-user-tie", "fa-user-astronaut", "fa-user-secret", "fa-user-ninja"];
  
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimate(false); 
      setTimeout(() => {
        setTickerData({ 
          name: fakeNames[Math.floor(Math.random() * fakeNames.length)], 
          amount: Math.floor(Math.random() * (4500 - 450 + 1) + 450), 
          time: "just now",
          icon: icons[Math.floor(Math.random() * icons.length)]
        });
        setAnimate(true);
      }, 300); 
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const copyCode = () => {
    if (profile?.referralCode) {
      navigator.clipboard.writeText(profile.referralCode);
      alert("Referral Code Copied: " + profile.referralCode);
    }
  };

  const progressPercentage = Math.min(((watchedCount % 10 || (watchedCount > 0 ? 10 : 0)) / 10) * 100, 100);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="bg-white border border-slate-100 rounded-2xl p-4 flex items-center shadow-sm min-h-[70px]">
        <div className={`flex items-center space-x-3 transition-all duration-500 ${animate ? 'opacity-100' : 'opacity-0'}`}>
           <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600"><i className={`fas ${tickerData.icon}`}></i></div>
           <div>
              <span className="text-sm font-bold block">{tickerData.name} <i className="fas fa-check-circle text-blue-500 text-[10px]"></i></span>
              <span className="text-xs text-slate-500">Withdrew <span className="text-green-600 font-bold">{currencySymbol}{tickerData.amount}</span></span>
           </div>
        </div>
      </div>

      <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
        <h2 className="text-lg opacity-60">Welcome back, {profile?.displayName || 'User'}</h2>
        <h1 className="text-5xl font-black tracking-tighter leading-none mb-10">Earnings.</h1>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white/5 p-6 rounded-3xl border border-white/10">
            <span className="text-[10px] uppercase font-black text-blue-300">Ads Stats</span>
            <div className="text-3xl font-black mt-1">{watchedCount} <span className="text-xs opacity-40">Ads</span></div>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-indigo-700 to-indigo-800 rounded-[2.5rem] p-8 text-white shadow-xl">
        <h3 className="text-3xl font-black mb-3">Refer & Earn</h3>
        <p className="text-sm opacity-80 mb-6">Earn {currencySymbol}{isIndia ? '10' : '0.15'} per friend.</p>
        <div className="flex items-center space-x-2 bg-white/10 p-4 rounded-2xl">
          <div className="flex-grow font-black tracking-[0.2em] text-center">{profile?.referralCode}</div>
          <button onClick={copyCode} className="bg-white text-blue-600 p-3 rounded-xl"><i className="fas fa-copy"></i></button>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div className="flex justify-between mb-4"><h3 className="font-black">Daily Progress</h3><span>{progressPercentage}%</span></div>
        <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
          <div style={{ width: `${progressPercentage}%` }} className="h-full bg-blue-600 transition-all duration-1000"></div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;