import React, { useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
  GoogleAuthProvider
} from 'firebase/auth';
import { auth, database } from '../firebase';
import { ref, set, get, update, increment, push } from 'firebase/database';
import { UserProfile, Transaction } from '../types';

const Login: React.FC = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [country, setCountry] = useState('India');
  const [referralCodeInput, setReferralCodeInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const uid = userCredential.user.uid;
        const myReferralCode = uid.slice(0, 6).toUpperCase();
        
        await updateProfile(userCredential.user, { displayName: name });
        
        let referredByUid = null;
        if (referralCodeInput.trim()) {
          const usersRef = ref(database, 'users');
          const usersSnapshot = await get(usersRef);
          if (usersSnapshot.exists()) {
            const allUsers = usersSnapshot.val();
            const referrerEntry = Object.entries(allUsers).find(
              ([_, u]: [string, any]) => (u as any).referralCode === referralCodeInput.trim().toUpperCase()
            );
            
            if (referrerEntry) {
              const [referrerUid] = referrerEntry;
              referredByUid = referrerUid;
              const referralRewardUSD = 0.125; 
              const referrerRef = ref(database, `users/${referrerUid}`);
              const referrerTxsRef = ref(database, `users/${referrerUid}/transactions`);
              
              await update(referrerRef, {
                balance: increment(referralRewardUSD),
                referralsCount: increment(1)
              });

              const newTx: Omit<Transaction, 'id'> = {
                type: 'referral_bonus',
                amount: referralRewardUSD,
                description: `Referral Bonus: Invited ${name}`,
                timestamp: Date.now(),
                status: 'completed'
              };
              await push(referrerTxsRef, newTx);
            }
          }
        }

        const userRef = ref(database, `users/${uid}`);
        const newProfile: UserProfile = {
          uid: uid,
          email: userCredential.user.email,
          displayName: name,
          balance: 0,
          totalWatched: 0,
          country: country,
          referralCode: myReferralCode,
          referredBy: referredByUid || undefined,
          referralsCount: 0
        };
        await set(userRef, newProfile);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const userRef = ref(database, `users/${result.user.uid}`);
      const snapshot = await get(userRef);
      if (!snapshot.exists()) {
        await set(userRef, {
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName,
          balance: 0,
          totalWatched: 0,
          country: 'India',
          referralCode: result.user.uid.slice(0, 6).toUpperCase(),
          referralsCount: 0
        });
      }
    } catch (err: any) {
      setError("Google Sign In failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center mb-10">
          <div className="inline-block p-4 bg-blue-600 rounded-full mb-4">
            <i className="fas fa-coins text-white text-3xl"></i>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 tracking-tighter">AdCash</h1>
          <p className="text-gray-500 mt-2 text-sm font-medium">Earn rewards by watching advertisements</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-4">
          {isRegister && (
            <>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-sm" placeholder="John Doe" required />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Country</label>
                <select value={country} onChange={(e) => setCountry(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none bg-white text-sm" required>
                  <option value="India">India (INR Rewards)</option>
                  <option value="Other">Other (Crypto Rewards)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Referral Code (Optional)</label>
                <input type="text" value={referralCodeInput} onChange={(e) => setReferralCodeInput(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-sm font-bold uppercase" placeholder="ENTER CODE" />
              </div>
            </>
          )}
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-sm" required />
          </div>
          <div>
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl outline-none text-sm" required />
          </div>

          {error && <div className="text-red-500 text-[10px] font-bold uppercase">{error}</div>}

          <button type="submit" disabled={loading} className="w-full py-4 bg-blue-600 text-white rounded-xl font-black uppercase tracking-widest hover:bg-blue-700 shadow-lg shadow-blue-200">
            {loading ? 'Processing...' : (isRegister ? 'Register' : 'Login Now')}
          </button>
        </form>

        <div className="relative my-8">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-100"></div></div>
          <div className="relative flex justify-center text-[10px] font-black uppercase text-gray-400 bg-white px-2">Social Login</div>
        </div>

        <button onClick={handleGoogleSignIn} className="w-full py-3.5 border border-slate-100 rounded-xl font-bold flex items-center justify-center space-x-2 text-sm">
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
          <span>Continue with Google</span>
        </button>

        <p className="mt-8 text-center text-xs text-gray-400 font-bold">
          {isRegister ? 'Have an account?' : "New user?"}
          <button onClick={() => setIsRegister(!isRegister)} className="ml-2 text-blue-600 underline">{isRegister ? 'Login' : 'Register'}</button>
        </p>
      </div>
    </div>
  );
};

export default Login;