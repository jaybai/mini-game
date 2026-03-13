'use client';

import { useState, useEffect, useCallback } from 'react';
import { shuffleBoard, moveTile, checkWin, type Board } from '@/lib/puzzle';

interface SlidingPuzzleProps {
  size: number;
  onWin?: (moves: number, time: number) => void;
}

export function SlidingPuzzle({ size, onWin }: SlidingPuzzleProps) {
  const [board, setBoard] = useState<Board>([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWon, setIsWon] = useState(false);

  const initGame = useCallback(() => {
    const newBoard = shuffleBoard(size);
    setBoard(newBoard);
    setMoves(0);
    setTime(0);
    setIsPlaying(true);
    setIsWon(false);
  }, [size]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !isWon) {
      interval = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isWon]);

  const handleTileClick = (row: number, col: number) => {
    if (!isPlaying || isWon) return;

    const newBoard = moveTile(board, row, col);
    
    if (newBoard !== board) {
      setBoard(newBoard);
      setMoves(m => m + 1);

      if (checkWin(newBoard)) {
        setIsWon(true);
        setIsPlaying(false);
        onWin?.(moves + 1, time);
      }
    }
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (board.length === 0) return null;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex gap-8 text-lg">
        <div className="bg-gray-100 px-4 py-2 rounded-lg">
          步数: <span className="font-bold">{moves}</span>
        </div>
        <div className="bg-gray-100 px-4 py-2 rounded-lg">
          时间: <span className="font-bold">{formatTime(time)}</span>
        </div>
      </div>

      <div
        className="grid gap-2 p-4 bg-gray-200 rounded-xl"
        style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}
      >
        {board.map((row, rowIndex) =>
          row.map((tile, colIndex) => (
            <button
              key={`${rowIndex}-${colIndex}`}
              onClick={() => handleTileClick(rowIndex, colIndex)}
              disabled={!isPlaying || isWon}
              className={`
                w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center
                text-2xl font-bold rounded-lg transition-all duration-150
                ${tile === 0 
                  ? 'bg-transparent cursor-default' 
                  : 'bg-white shadow-md hover:scale-105 active:scale-95 cursor-pointer'}
                ${isWon && tile !== 0 ? 'bg-green-500 text-white' : ''}
              `}
            >
              {tile !== 0 && tile}
            </button>
          ))
        )}
      </div>

      {isWon && (
        <div className="text-2xl font-bold text-green-600 mb-4">
          🎉 恭喜完成！用时 {formatTime(time)}，步数 {moves}
        </div>
      )}

      <button
        onClick={initGame}
        className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
      >
        重新开始
      </button>
    </div>
  );
}
