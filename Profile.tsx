import React from 'react';
import { Link } from 'react-router-dom';
import { UserProfile } from '../types';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase';

interface ProfileProps {
  profile: UserProfile | null;
}

const Profile: React.FC<ProfileProps> = ({ profile }) => {
  const isIndia = profile?.country === 'India';
  const currencySymbol = isIndia ? '₹' : '$';
  const displayBalance = (profile?.balance || 0) * (isIndia ? 80 : 1);

  const handleSignOut = () => signOut(auth);

  const txs = profile?.transactions ? Object.values(profile.transactions).sort((a: any, b: any) => b.timestamp - a.timestamp) : [];

  return (
    <div className="max-w-md mx-auto space-y-8 animate-in fade-in">
      <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl">
        <div className="flex items-center space-x-4 mb-8">
           <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-2xl font-black">{profile?.displayName?.charAt(0)}</div>
           <div><h2 className="text-xl font-bold">{profile?.displayName}</h2><span className="text-xs opacity-50 uppercase tracking-widest">UID: {profile?.uid?.slice(0, 8)}</span></div>
        </div>
        <div className="flex justify-between items-center bg-white/5 p-6 rounded-3xl border border-white/10">
          <div><p className="text-[10px] opacity-40 uppercase font-black">Balance</p><div className="text-3xl font-black">{currencySymbol}{displayBalance.toFixed(2)}</div></div>
          <Link to="/wallet" className="bg-blue-600 px-6 py-3 rounded-xl font-black text-xs uppercase shadow-lg shadow-blue-500/20">Wallet</Link>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
        <h3 className="font-black uppercase text-xs text-slate-400 mb-6">Recent Activity</h3>
        <div className="space-y-4">
          {txs.length > 0 ? txs.slice(0, 5).map((t: any, i) => (
            <div key={i} className="flex justify-between items-center p-4 bg-slate-50 border border-slate-100 rounded-2xl">
              <span className="text-xs font-bold text-slate-800">{t.description}</span>
              <div className="text-right">
                <span className="text-sm font-black block">{t.amount > 0 ? '+' : ''}{currencySymbol}{(t.amount * (isIndia ? 80 : 1)).toFixed(2)}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase">{t.status}</span>
              </div>
            </div>
          )) : <p className="text-center text-xs text-slate-300 py-8 font-bold uppercase tracking-widest">No activity yet</p>}
        </div>
      </div>

      <button onClick={handleSignOut} className="w-full py-5 text-slate-400 font-black uppercase text-xs border border-slate-100 rounded-2xl hover:text-red-500 hover:border-red-100 transition shadow-sm bg-white">Logout</button>
    </div>
  );
};

export default Profile;