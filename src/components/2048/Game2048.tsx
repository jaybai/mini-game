'use client';

import { useState, useEffect, useCallback } from 'react';

type Grid = number[][];

const GRID_SIZE = 4;

function getEmptyCell(grid: Grid): [number, number][] {
  const empty: [number, number][] = [];
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] === 0) {
        empty.push([i, j]);
      }
    }
  }
  return empty;
}

function addRandomTile(grid: Grid): Grid {
  const empty = getEmptyCell(grid);
  if (empty.length === 0) return grid;

  const [row, col] = empty[Math.floor(Math.random() * empty.length)];
  const newGrid = grid.map(r => [...r]);
  newGrid[row][col] = Math.random() < 0.9 ? 2 : 4;
  return newGrid;
}

function createEmptyGrid(): Grid {
  return Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(0));
}

function moveLeft(grid: Grid): { grid: Grid; score: number; moved: boolean } {
  let score = 0;
  let moved = false;
  const newGrid = grid.map(row => {
    const filtered = row.filter(n => n !== 0);
    const merged: number[] = [];
    
    for (let i = 0; i < filtered.length; i++) {
      if (i < filtered.length - 1 && filtered[i] === filtered[i + 1]) {
        merged.push(filtered[i] * 2);
        score += filtered[i] * 2;
        i++;
      } else {
        merged.push(filtered[i]);
      }
    }
    
    while (merged.length < GRID_SIZE) {
      merged.push(0);
    }
    
    if (merged.join(',') !== row.join(',')) {
      moved = true;
    }
    
    return merged;
  });

  return { grid: newGrid, score, moved };
}

function rotateGrid(grid: Grid): Grid {
  const newGrid = createEmptyGrid();
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      newGrid[i][j] = grid[GRID_SIZE - 1 - j][i];
    }
  }
  return newGrid;
}

function move(grid: Grid, direction: 'left' | 'right' | 'up' | 'down'): { grid: Grid; score: number; moved: boolean } {
  let tempGrid = grid;

  if (direction === 'right') {
    tempGrid = tempGrid.map(row => [...row].reverse());
  } else if (direction === 'up') {
    tempGrid = rotateGrid(grid);
    tempGrid = rotateGrid(tempGrid);
    tempGrid = rotateGrid(tempGrid);
  } else if (direction === 'down') {
    tempGrid = rotateGrid(grid);
  }

  const { grid: movedGrid, score, moved } = moveLeft(tempGrid);

  let finalGrid = movedGrid;
  if (direction === 'right') {
    finalGrid = movedGrid.map(row => [...row].reverse());
  } else if (direction === 'up') {
    finalGrid = rotateGrid(movedGrid);
  } else if (direction === 'down') {
    finalGrid = rotateGrid(movedGrid);
    finalGrid = rotateGrid(finalGrid);
    finalGrid = rotateGrid(finalGrid);
  }

  return { grid: finalGrid, score, moved };
}

function checkWin(grid: Grid): boolean {
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] === 2048) return true;
    }
  }
  return false;
}

function checkGameOver(grid: Grid): boolean {
  for (let i = 0; i < GRID_SIZE; i++) {
    for (let j = 0; j < GRID_SIZE; j++) {
      if (grid[i][j] === 0) return false;
      if (j < GRID_SIZE - 1 && grid[i][j] === grid[i][j + 1]) return false;
      if (i < GRID_SIZE - 1 && grid[i][j] === grid[i + 1][j]) return false;
    }
  }
  return true;
}

function getTileColor(value: number): string {
  const colors: Record<number, string> = {
    2: 'bg-gray-200 text-gray-800',
    4: 'bg-gray-300 text-gray-800',
    8: 'bg-orange-300 text-white',
    16: 'bg-orange-400 text-white',
    32: 'bg-orange-500 text-white',
    64: 'bg-orange-600 text-white',
    128: 'bg-yellow-400 text-white',
    256: 'bg-yellow-500 text-white',
    512: 'bg-yellow-600 text-white',
    1024: 'bg-yellow-700 text-white',
    2048: 'bg-yellow-800 text-white',
  };
  return colors[value] || 'bg-gray-900 text-white';
}

export function Game2048() {
  const [grid, setGrid] = useState<Grid>(createEmptyGrid());
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('2048-best-score');
    if (saved) setBestScore(parseInt(saved));
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !isWon && !isGameOver) {
      interval = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isWon, isGameOver]);

  const initGame = useCallback(() => {
    let newGrid = createEmptyGrid();
    newGrid = addRandomTile(newGrid);
    newGrid = addRandomTile(newGrid);
    setGrid(newGrid);
    setScore(0);
    setTime(0);
    setIsPlaying(true);
    setIsWon(false);
    setIsGameOver(false);
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isPlaying || isWon || isGameOver) return;

    const directions: Record<string, 'left' | 'right' | 'up' | 'down'> = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
      w: 'up',
      a: 'left',
      s: 'down',
      d: 'right',
    };

    const direction = directions[e.key];
    if (!direction) return;

    e.preventDefault();

    const { grid: newGrid, score: addedScore, moved } = move(grid, direction);

    if (moved) {
      const gridWithTile = addRandomTile(newGrid);
      setGrid(gridWithTile);
      setScore(s => {
        const newScore = s + addedScore;
        return newScore;
      });

      if (checkWin(gridWithTile)) {
        setIsWon(true);
        setIsPlaying(false);
      } else if (checkGameOver(gridWithTile)) {
        setIsGameOver(true);
        setIsPlaying(false);
      }
    }
  }, [grid, isPlaying, isWon, isGameOver]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      localStorage.setItem('2048-best-score', score.toString());
    }
  }, [score, bestScore]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex gap-6 text-lg">
        <div className="bg-gray-100 px-4 py-2 rounded-lg">
          分数: <span className="font-bold">{score}</span>
        </div>
        <div className="bg-gray-100 px-4 py-2 rounded-lg">
          最高分: <span className="font-bold">{bestScore}</span>
        </div>
        <div className="bg-gray-100 px-4 py-2 rounded-lg">
          时间: <span className="font-bold">{formatTime(time)}</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 p-4 bg-gray-300 rounded-xl w-72 h-72 sm:w-80 sm:h-80">
        {grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={`
                flex items-center justify-center rounded-lg text-xl font-bold
                transition-all duration-150
                ${cell !== 0 ? getTileColor(cell) : 'bg-gray-200'}
                ${cell >= 1000 ? 'text-base' : 'text-xl'}
              `}
            >
              {cell !== 0 && cell}
            </div>
          ))
        )}
      </div>

      {isWon && (
        <div className="text-2xl font-bold text-green-600 mb-4">
          🎉 恭喜达到 2048！
        </div>
      )}

      {isGameOver && !isWon && (
        <div className="text-2xl font-bold text-red-600 mb-4">
          💥 游戏结束！
        </div>
      )}

      <div className="flex gap-4">
        <button
          onClick={initGame}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
        >
          重新开始
        </button>
      </div>

      <p className="text-gray-500 text-sm mt-4">
        使用方向键或 WASD 控制移动
      </p>
    </div>
  );
}
