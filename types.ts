export interface PaymentMethod {
  type: 'bank' | 'paypal' | 'crypto';
  details: string;
  label: string;
}

export interface Transaction {
  id: string;
  type: 'ad_reward' | 'withdrawal' | 'recharge' | 'referral_bonus';
  amount: number; 
  description: string;
  timestamp: number;
  status: 'completed' | 'pending' | 'failed' | 'rejected';
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  balance: number; 
  totalWatched: number;
  country: string;
  referralCode: string;
  referredBy?: string;
  referralsCount?: number;
  lastClaimed?: number;
  transactions?: Record<string, Transaction>;
  paymentMethods?: Record<string, PaymentMethod>;
}

export interface Ad {
  id: string;
  title: string;
  description: string;
  reward: number; 
  duration: number; 
  thumbnail: string;
  videoUrl: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}