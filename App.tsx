import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { ref, onValue, update } from 'firebase/database';
import { auth, database } from './firebase';
import { UserProfile } from './types';

// Layout & Components
import Navbar from './components/Navbar';
import AIChatSupport from './components/AIChatSupport';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import AdsList from './pages/AdsList';
import Profile from './pages/Profile';
import Wallet from './pages/Wallet';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showTelegramModal, setShowTelegramModal] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const userRef = ref(database, `users/${currentUser.uid}`);
        onValue(userRef, (snapshot) => {
          const data = snapshot.val();
          if (data) {
            if (!data.referralCode) {
              const generatedCode = currentUser.uid.slice(0, 6).toUpperCase();
              update(userRef, { referralCode: generatedCode });
            }
            setProfile(data);
            
            const hasSeenModal = sessionStorage.getItem('hasSeenTelegramJoin');
            if (!hasSeenModal) {
              setShowTelegramModal(true);
            }
          }
          setLoading(false);
        });
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleJoinTelegram = () => {
    window.open('https://t.me/satyamstorem', '_blank');
    sessionStorage.setItem('hasSeenTelegramJoin', 'true');
    setShowTelegramModal(false);
  };

  const closeTelegramModal = () => {
    sessionStorage.setItem('hasSeenTelegramJoin', 'true');
    setShowTelegramModal(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-50 flex flex-col pb-20 md:pb-0">
        <Navbar profile={profile} />
        
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard profile={profile} />} />
            <Route path="/ads" element={<AdsList profile={profile} />} />
            <Route path="/profile" element={<Profile profile={profile} />} />
            <Route path="/wallet" element={<Wallet profile={profile} />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <AIChatSupport />

        {showTelegramModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white rounded-[2.5rem] w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in duration-300">
              <div className="bg-[#0088cc] p-8 text-center text-white relative">
                <div className="absolute top-0 right-0 p-4">
                   <button onClick={closeTelegramModal} className="text-white/50 hover:text-white">
                     <i className="fas fa-times"></i>
                   </button>
                </div>
                <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-white/30">
                  <i className="fab fa-telegram-plane text-4xl"></i>
                </div>
                <h2 className="text-2xl font-black tracking-tight">Join Official Channel</h2>
                <p className="text-white/80 text-xs mt-2 font-medium uppercase tracking-widest">AdCash Global Updates</p>
              </div>
              <div className="p-8 text-center">
                <p className="text-slate-600 text-sm leading-relaxed mb-8">
                  Get instant payment proofs, new ads, and bonus codes. Join <span className="font-black text-slate-900">@satyamstorem</span> now!
                </p>
                <button 
                  onClick={handleJoinTelegram}
                  className="w-full py-5 bg-[#0088cc] text-white rounded-3xl font-black uppercase text-xs tracking-[0.2em] shadow-xl hover:scale-[1.02] active:scale-95 transition-all mb-4"
                >
                  Join Telegram
                </button>
                <button 
                  onClick={closeTelegramModal}
                  className="text-slate-400 text-[10px] font-black uppercase tracking-widest hover:text-slate-600"
                >
                  Maybe Later
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </BrowserRouter>
  );
};

export default App;