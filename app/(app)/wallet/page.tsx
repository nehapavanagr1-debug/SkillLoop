import type { Metadata } from 'next';
import WalletView from '@/components/app/WalletView';

export const metadata: Metadata = { title: 'Wallet & History — SkillLoop' };

export default function WalletPage() {
  return <WalletView />;
}
