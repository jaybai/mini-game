'use client';

import { useState, useEffect, useCallback } from 'react';

type Direction = 'up' | 'down' | 'left' | 'right';
type Position = { x: number; y: number };

const BOARD_SIZE = 20;
const INITIAL_SPEED = 150;

export function Snake() {
  const [snake, setSnake] = useState<Position[]>([
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 },
  ]);
  const [direction, setDirection] = useState<Direction>('up');
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [speed, setSpeed] = useState(INITIAL_SPEED);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  useEffect(() => {
    const saved = localStorage.getItem('snake-best-score');
    if (saved) setBestScore(parseInt(saved));

    const savedDifficulty = localStorage.getItem('snake-difficulty') as 'easy' | 'medium' | 'hard' | null;
    if (savedDifficulty) {
      setDifficulty(savedDifficulty);
      setSpeed(savedDifficulty === 'easy' ? 200 : savedDifficulty === 'medium' ? 150 : 100);
    }
  }, []);

  const generateFood = useCallback((): Position => {
    let newFood: Position;
    let isOnSnake = true;
    while (isOnSnake) {
      newFood = {
        x: Math.floor(Math.random() * BOARD_SIZE),
        y: Math.floor(Math.random() * BOARD_SIZE),
      };
      isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!isOnSnake) return newFood;
    }
    return newFood!;
  }, [snake]);

  const initGame = useCallback(() => {
    setSnake([
      { x: 10, y: 10 },
      { x: 10, y: 11 },
      { x: 10, y: 12 },
    ]);
    setDirection('up');
    setFood(generateFood());
    setScore(0);
    setTime(0);
    setIsPlaying(true);
    setIsGameOver(false);
    setSpeed(difficulty === 'easy' ? 200 : difficulty === 'medium' ? 150 : 100);
  }, [difficulty, generateFood]);

  useEffect(() => {
    if (isPlaying && !isGameOver) {
      const interval = setInterval(() => {
        moveSnake();
      }, speed);
      return () => clearInterval(interval);
    }
  }, [isPlaying, isGameOver, snake, direction, speed]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const moveSnake = useCallback(() => {
    setSnake(prevSnake => {
      const head = prevSnake[0];
      const newHead = { ...head };

      switch (direction) {
        case 'up':
          newHead.y -= 1;
          break;
        case 'down':
          newHead.y += 1;
          break;
        case 'left':
          newHead.x -= 1;
          break;
        case 'right':
          newHead.x += 1;
          break;
      }

      if (
        newHead.x < 0 ||
        newHead.x >= BOARD_SIZE ||
        newHead.y < 0 ||
        newHead.y >= BOARD_SIZE ||
        prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)
      ) {
        setIsPlaying(false);
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      if (newHead.x === food.x && newHead.y === food.y) {
        setScore(s => s + 10);
        setFood(generateFood());
      } else {
        newSnake.pop();
      }

      return newSnake;
    });
  }, [direction, food, generateFood]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOver) return;

      if (!isPlaying) {
        if (e.key === ' ' || e.key === 'Enter') {
          initGame();
        }
        return;
      }

      const keyMap: Record<string, Direction> = {
        ArrowUp: 'up',
        w: 'up',
        ArrowDown: 'down',
        s: 'down',
        ArrowLeft: 'left',
        a: 'left',
        ArrowRight: 'right',
        d: 'right',
      };

      const newDirection = keyMap[e.key];
      if (!newDirection) return;

      const opposites: Record<Direction, Direction> = {
        up: 'down',
        down: 'up',
        left: 'right',
        right: 'left',
      };

      if (opposites[newDirection] !== direction) {
        setDirection(newDirection);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isGameOver, direction, initGame]);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      localStorage.setItem('snake-best-score', score.toString());
    }
  }, [score, bestScore]);

  const handleDifficultyChange = (newDifficulty: 'easy' | 'medium' | 'hard') => {
    setDifficulty(newDifficulty);
    setSpeed(newDifficulty === 'easy' ? 200 : newDifficulty === 'medium' ? 150 : 100);
    localStorage.setItem('snake-difficulty', newDifficulty);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isPlaying && !isGameOver && snake.length === 3) {
    return (
      <div className="flex flex-col items-center gap-6">
        <div className="text-2xl font-bold text-gray-800 mb-4">贪吃蛇</div>
        
        <div className="flex gap-2 mb-4">
          {(['easy', 'medium', 'hard'] as const).map(d => (
            <button
              key={d}
              onClick={() => handleDifficultyChange(d)}
              className={`
                px-4 py-2 rounded-lg font-medium transition-colors
                ${difficulty === d 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}
              `}
            >
              {d === 'easy' ? '简单' : d === 'medium' ? '中等' : '困难'}
            </button>
          ))}
        </div>

        <button
          onClick={initGame}
          className="px-8 py-4 bg-green-500 text-white text-xl rounded-lg hover:bg-green-600 transition-colors"
        >
          开始游戏
        </button>
        <p className="text-gray-500">按空格键或点击按钮开始</p>
      </div>
    );
  }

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

      <div className="relative">
        <div
          className="grid bg-gray-800 p-1 rounded"
          style={{ gridTemplateColumns: `repeat(${BOARD_SIZE}, 1fr)` }}
        >
          {Array(BOARD_SIZE * BOARD_SIZE)
            .fill(null)
            .map((_, index) => {
              const x = index % BOARD_SIZE;
              const y = Math.floor(index / BOARD_SIZE);
              const isSnake = snake.some(segment => segment.x === x && segment.y === y);
              const isHead = snake[0].x === x && snake[0].y === y;
              const isFood = food.x === x && food.y === y;

              return (
                <div
                  key={index}
                  className={`
                    w-4 h-4 sm:w-5 sm:h-5
                    ${isHead ? 'bg-green-600 rounded-sm' : ''}
                    ${isSnake && !isHead ? 'bg-green-400 rounded-sm' : ''}
                    ${isFood ? 'bg-red-500 rounded-full' : ''}
                  `}
                />
              );
            })}
        </div>
      </div>

      {isGameOver && (
        <div className="text-2xl font-bold text-red-600 mb-4">
          💥 游戏结束！最终分数: {score}
        </div>
      )}

      <button
        onClick={initGame}
        className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-medium"
      >
        重新开始
      </button>

      <div className="text-sm text-gray-600 space-y-1">
        <p>↑ / W - 上</p>
        <p>↓ / S - 下</p>
        <p>← / A - 左</p>
        <p>→ / D - 右</p>
      </div>
    </div>
  );
}
