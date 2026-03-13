'use client';

import { useRouter } from 'next/navigation';
import { SheepGame } from '@/components/sheep/SheepGame';

export default function SheepPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-8 px-4">
      <div className="max-w-lg mx-auto">
        <button
          onClick={() => router.push('/')}
          className="mb-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-colors flex items-center gap-2"
        >
          ← 返回
        </button>
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">🐑 羊了个羊</h1>
        <SheepGame />
      </div>
    </main>
  );
}
