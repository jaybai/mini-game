'use client';

import Link from 'next/link';
import { Game2048 } from '@/components/2048/Game2048';

export default function Game2048Page() {
  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-amber-50 to-orange-50">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">2048</h1>
          <Link
            href="/"
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
          >
            ← 返回
          </Link>
        </div>

        <Game2048 />
      </div>
    </main>
  );
}
