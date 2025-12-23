import React, { useState } from 'react';
import { UserProfile, Transaction } from '../types';
import { ref, push, update, increment } from 'firebase/database';
import { database } from '../firebase';

interface WalletProps {
  profile: UserProfile | null;
}

const Wallet: React.FC<WalletProps> = ({ profile }) => {
  const isIndia = profile?.country === 'India';
  const currencySymbol = isIndia ? '₹' : '$';
  const conversionRate = isIndia ? 80 : 1;
  const displayBalance = (profile?.balance || 0) * conversionRate;
  const threshold = isIndia ? 10 : 0.15;

  const [method, setMethod] = useState<'upi' | 'bank' | 'crypto'>(isIndia ? 'upi' : 'crypto');
  const [amount, setAmount] = useState('');
  const [details, setDetails] = useState('');

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(amount);
    if (isNaN(val) || val < threshold || val > displayBalance) return alert("Invalid amount");

    try {
      const userRef = ref(database, `users/${profile?.uid}`);
      const transactionsRef = ref(database, `users/${profile?.uid}/transactions`);
      await update(userRef, { balance: increment(-(val / conversionRate)) });
      await push(transactionsRef, {
        type: 'withdrawal',
        amount: val / conversionRate,
        description: `Withdrawal via ${method.toUpperCase()}`,
        timestamp: Date.now(),
        status: 'pending'
      });
      alert("Success!");
      setAmount(''); setDetails('');
    } catch (err) { console.error(err); }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-12">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
        <h3 className="text-gray-400 font-bold uppercase text-xs">Balance</h3>
        <div className="text-4xl font-black">{currencySymbol}{displayBalance.toFixed(2)}</div>
      </div>
      <form onSubmit={handleWithdraw} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
        <h2 className="text-2xl font-bold">Request Cashout</h2>
        <div className="flex space-x-2 mb-4">
           {isIndia ? (
             <button type="button" onClick={() => setMethod('upi')} className={`px-4 py-2 rounded-lg text-xs font-bold ${method === 'upi' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>UPI</button>
           ) : (
             <button type="button" onClick={() => setMethod('crypto')} className={`px-4 py-2 rounded-lg text-xs font-bold ${method === 'crypto' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>PayPal</button>
           )}
           <button type="button" onClick={() => setMethod('bank')} className={`px-4 py-2 rounded-lg text-xs font-bold ${method === 'bank' ? 'bg-blue-600 text-white' : 'bg-slate-100'}`}>Bank</button>
        </div>
        <input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold" placeholder={`Amount (${currencySymbol})`} />
        <input type="text" value={details} onChange={(e) => setDetails(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none" placeholder="Account Details / UPI / PayPal" />
        <button type="submit" className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-blue-700 transition">Withdraw Now</button>
      </form>
    </div>
  );
};

export default Wallet;