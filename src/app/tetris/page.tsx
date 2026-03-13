'use client';

import Link from 'next/link';
import { Tetris } from '@/components/tetris/Tetris';

export default function TetrisPage() {
  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-slate-50 to-purple-50">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">俄罗斯方块</h1>
          <Link
            href="/"
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
          >
            ← 返回
          </Link>
        </div>

        <Tetris />
      </div>
    </main>
  );
}
