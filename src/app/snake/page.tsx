'use client';

import Link from 'next/link';
import { Snake } from '@/components/snake/Snake';

export default function SnakePage() {
  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-green-50 to-emerald-50">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">贪吃蛇</h1>
          <Link
            href="/"
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
          >
            ← 返回
          </Link>
        </div>

        <Snake />
      </div>
    </main>
  );
}
