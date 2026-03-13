'use client';

import { useState } from 'react';
import Link from 'next/link';
import { SlidingPuzzle } from '@/components/sliding-puzzle/SlidingPuzzle';

type Difficulty = 3 | 4 | 5;

export default function SlidingPuzzlePage() {
  const [difficulty, setDifficulty] = useState<Difficulty>(4);
  const [gameKey, setGameKey] = useState(0);

  const handleWin = (moves: number, time: number) => {
    console.log(`Won! Moves: ${moves}, Time: ${time}s`);
  };

  return (
    <main className="min-h-screen p-8 bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-800">数字华容道</h1>
          <Link
            href="/"
            className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition-colors"
          >
            ← 返回
          </Link>
        </div>

        <div className="flex justify-center gap-4 mb-8">
          {([3, 4, 5] as Difficulty[]).map(n => (
            <button
              key={n}
              onClick={() => {
                setDifficulty(n);
                setGameKey(k => k + 1);
              }}
              className={`
                px-6 py-2 rounded-lg font-medium transition-colors
                ${difficulty === n 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-white text-gray-700 hover:bg-gray-100'}
              `}
            >
              {n === 3 ? '简单' : n === 4 ? '经典' : '困难'} ({n}×{n})
            </button>
          ))}
        </div>

        <SlidingPuzzle 
          key={gameKey} 
          size={difficulty} 
          onWin={handleWin} 
        />
      </div>
    </main>
  );
}
