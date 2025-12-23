import React, { useState, useEffect } from 'react';
import { UserProfile, Ad, Transaction } from '../types';
import { ref, update, increment, push } from 'firebase/database';
import { database } from '../firebase';

const MOCK_ADS: Ad[] = [
  { id: 'monetag_1', title: 'Premium Terminal 1', description: 'Monetag Sponsored Ad', reward: 0.15, duration: 15, thumbnail: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=400', videoUrl: '' },
  { id: 'monetag_2', title: 'Premium Terminal 2', description: 'Monetag Sponsored Ad', reward: 0.20, duration: 20, thumbnail: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=400', videoUrl: '' },
];

interface AdsListProps {
  profile: UserProfile | null;
}

const AdsList: React.FC<AdsListProps> = ({ profile }) => {
  const [selectedAd, setSelectedAd] = useState<Ad | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isWatching, setIsWatching] = useState(false);
  const [completed, setCompleted] = useState(false);

  const conversionRate = profile?.country === 'India' ? 80 : 1;

  useEffect(() => {
    let timer: any;
    if (isWatching && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (isWatching && timeLeft === 0) {
      handleAdCompletion();
    }
    return () => clearInterval(timer);
  }, [isWatching, timeLeft]);

  const handleStartWatching = (ad: Ad) => {
    const sdkFunction = (window as any).show_10343617;
    if (typeof sdkFunction === 'function') {
      sdkFunction();
      setSelectedAd(ad);
      setTimeLeft(ad.duration);
      setIsWatching(true);
      setCompleted(false);
    } else {
      alert("Provider loading... Please try again.");
    }
  };

  const handleAdCompletion = async () => {
    if (!profile || !selectedAd || completed) return;
    setCompleted(true);
    try {
      const userRef = ref(database, `users/${profile.uid}`);
      const transactionsRef = ref(database, `users/${profile.uid}/transactions`);
      await update(userRef, { balance: increment(selectedAd.reward), totalWatched: increment(1) });
      await push(transactionsRef, {
        type: 'ad_reward',
        amount: selectedAd.reward,
        description: `Ad: ${selectedAd.title}`,
        timestamp: Date.now(),
        status: 'completed'
      });
    } catch (err) { console.error(err); }
  };

  return (
    <div className="max-w-6xl mx-auto pb-12 animate-in fade-in">
      <h1 className="text-4xl font-black text-slate-900 mb-10 px-6">Terminals</h1>
      <div className="grid sm:grid-cols-2 gap-8 px-6">
        {MOCK_ADS.map((ad) => (
          <div key={ad.id} className="bg-white rounded-[2.5rem] overflow-hidden border border-slate-100 shadow-sm p-8">
            <h3 className="font-black text-xl mb-2">{ad.title}</h3>
            <p className="text-slate-400 text-xs mb-8 uppercase tracking-widest">{ad.reward * conversionRate} Credits</p>
            <button onClick={() => handleStartWatching(ad)} className="w-full py-5 bg-slate-900 text-white rounded-[1.8rem] font-black uppercase text-[10px] tracking-[0.3em]">View & Earn</button>
          </div>
        ))}
      </div>

      {selectedAd && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/95 p-4">
          <div className="bg-white rounded-[3.5rem] p-12 text-center max-w-md w-full">
            {!completed ? (
              <>
                <h2 className="text-3xl font-black mb-10">Verification: {timeLeft}s</h2>
                <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto animate-spin"><i className="fas fa-sync"></i></div>
              </>
            ) : (
              <div>
                <i className="fas fa-check-circle text-6xl text-green-500 mb-6"></i>
                <h3 className="text-2xl font-black">Success!</h3>
                <button onClick={() => setSelectedAd(null)} className="mt-8 px-8 py-4 bg-slate-900 text-white rounded-2xl">Continue</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdsList;