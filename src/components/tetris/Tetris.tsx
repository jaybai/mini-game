'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

type Board = (number | null)[][];
type Tetromino = number[][];

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

const TETROMINOES: Tetromino[] = [
  [[1, 1, 1, 1]], // I
  [[1, 1], [1, 1]], // O
  [[1, 1, 1], [0, 1, 0]], // T
  [[1, 1, 1], [1, 0, 0]], // L
  [[1, 1, 1], [0, 0, 1]], // J
  [[1, 1, 0], [0, 1, 1]], // S
  [[0, 1, 1], [1, 1, 0]], // Z
];

const TETROMINO_COLORS = [
  'bg-cyan-400',
  'bg-yellow-400',
  'bg-purple-400',
  'bg-orange-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-red-500',
];

function createEmptyBoard(): Board {
  return Array(BOARD_HEIGHT).fill(null).map(() => Array(BOARD_WIDTH).fill(null));
}

function getRandomTetromino(): { shape: Tetromino; color: string; index: number } {
  const index = Math.floor(Math.random() * TETROMINOES.length);
  return {
    shape: TETROMINOES[index],
    color: TETROMINO_COLORS[index],
    index,
  };
}

function rotateMatrix(matrix: Tetromino): Tetromino {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const rotated: Tetromino = [];
  for (let j = 0; j < cols; j++) {
    rotated.push([]);
    for (let i = rows - 1; i >= 0; i--) {
      rotated[j].push(matrix[i][j]);
    }
  }
  return rotated;
}

function checkCollision(board: Board, shape: Tetromino, posX: number, posY: number): boolean {
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x] !== 0) {
        const newX = posX + x;
        const newY = posY + y;
        if (newX < 0 || newX >= BOARD_WIDTH || newY >= BOARD_HEIGHT) {
          return true;
        }
        if (newY >= 0 && board[newY][newX] !== null) {
          return true;
        }
      }
    }
  }
  return false;
}

function mergeTetromino(board: Board, shape: Tetromino, posX: number, posY: number, colorIndex: number): Board {
  const newBoard = board.map(row => [...row]);
  for (let y = 0; y < shape.length; y++) {
    for (let x = 0; x < shape[y].length; x++) {
      if (shape[y][x] !== 0) {
        const newY = posY + y;
        const newX = posX + x;
        if (newY >= 0 && newY < BOARD_HEIGHT && newX >= 0 && newX < BOARD_WIDTH) {
          newBoard[newY][newX] = colorIndex;
        }
      }
    }
  }
  return newBoard;
}

function clearLines(board: Board): { board: Board; linesCleared: number } {
  const newBoard = board.filter(row => row.some(cell => cell === null));
  const linesCleared = BOARD_HEIGHT - newBoard.length;
  for (let i = 0; i < linesCleared; i++) {
    newBoard.unshift(Array(BOARD_WIDTH).fill(null));
  }
  return { board: newBoard, linesCleared };
}

export function Tetris() {
  const [board, setBoard] = useState<Board>(createEmptyBoard());
  const [currentPiece, setCurrentPiece] = useState<{ shape: Tetromino; color: string; index: number } | null>(null);
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [level, setLevel] = useState(1);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('tetris-best-score');
    if (saved) setBestScore(parseInt(saved));
  }, []);

  const spawnPiece = useCallback(() => {
    const piece = getRandomTetromino();
    setCurrentPiece(piece);
    setPosX(Math.floor((BOARD_WIDTH - piece.shape[0].length) / 2));
    setPosY(0);

    if (checkCollision(board, piece.shape, Math.floor((BOARD_WIDTH - piece.shape[0].length) / 2), 0)) {
      setIsPlaying(false);
      setIsGameOver(true);
    }
  }, [board]);

  const initGame = useCallback(() => {
    setBoard(createEmptyBoard());
    setScore(0);
    setTime(0);
    setLevel(1);
    setIsPlaying(true);
    setIsGameOver(false);
  }, []);

  useEffect(() => {
    if (isPlaying && !isGameOver && !currentPiece) {
      const piece = getRandomTetromino();
      setCurrentPiece(piece);
      setPosX(Math.floor((BOARD_WIDTH - piece.shape[0].length) / 2));
      setPosY(0);
    }
  }, [isPlaying, isGameOver, currentPiece]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !isGameOver && currentPiece) {
      const speed = Math.max(100, 1000 - (level - 1) * 100);
      interval = setInterval(() => {
        moveDown();
      }, speed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isGameOver, currentPiece, posY, level]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setTime(t => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const moveDown = useCallback(() => {
    if (!currentPiece) return;

    if (!checkCollision(board, currentPiece.shape, posX, posY + 1)) {
      setPosY(y => y + 1);
    } else {
      const newBoard = mergeTetromino(board, currentPiece.shape, posX, posY, currentPiece.index);
      const { board: clearedBoard, linesCleared } = clearLines(newBoard);
      setBoard(clearedBoard);

      const points = linesCleared * 100 * linesCleared;
      setScore(s => {
        const newScore = s + points;
        const newLevel = Math.floor(newScore / 500) + 1;
        if (newLevel !== level) setLevel(newLevel);
        return newScore;
      });

      spawnPiece();
    }
  }, [board, currentPiece, posX, posY, spawnPiece, level]);

  const move = useCallback((direction: 'left' | 'right' | 'down') => {
    if (!currentPiece || isGameOver) return;

    if (direction === 'left' && !checkCollision(board, currentPiece.shape, posX - 1, posY)) {
      setPosX(x => x - 1);
    } else if (direction === 'right' && !checkCollision(board, currentPiece.shape, posX + 1, posY)) {
      setPosX(x => x + 1);
    } else if (direction === 'down') {
      moveDown();
    }
  }, [board, currentPiece, posX, posY, isGameOver, moveDown]);

  const rotate = useCallback(() => {
    if (!currentPiece || isGameOver) return;

    const rotated = rotateMatrix(currentPiece.shape);
    if (!checkCollision(board, rotated, posX, posY)) {
      setCurrentPiece({ ...currentPiece, shape: rotated });
    } else if (!checkCollision(board, rotated, posX - 1, posY)) {
      setCurrentPiece({ ...currentPiece, shape: rotated });
      setPosX(x => x - 1);
    } else if (!checkCollision(board, rotated, posX + 1, posY)) {
      setCurrentPiece({ ...currentPiece, shape: rotated });
      setPosX(x => x + 1);
    }
  }, [board, currentPiece, posX, posY, isGameOver]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isGameOver) return;

      if (!isPlaying && !currentPiece) {
        if (e.key === ' ' || e.key === 'Enter') {
          initGame();
        }
        return;
      }

      switch (e.key) {
        case 'ArrowLeft':
        case 'a':
          move('left');
          break;
        case 'ArrowRight':
        case 'd':
          move('right');
          break;
        case 'ArrowDown':
        case 's':
          move('down');
          break;
        case 'ArrowUp':
        case 'w':
          rotate();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isGameOver, currentPiece, move, rotate, initGame]);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
      localStorage.setItem('tetris-best-score', score.toString());
    }
  }, [score, bestScore]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderBoard = () => {
    const displayBoard = board.map(row => [...row]);
    
    if (currentPiece && isPlaying) {
      for (let y = 0; y < currentPiece.shape.length; y++) {
        for (let x = 0; x < currentPiece.shape[y].length; x++) {
          if (currentPiece.shape[y][x] !== 0) {
            const newY = posY + y;
            const newX = posX + x;
            if (newY >= 0 && newY < BOARD_HEIGHT && newX >= 0 && newX < BOARD_WIDTH) {
              displayBoard[newY][newX] = currentPiece.index;
            }
          }
        }
      }
    }

    return displayBoard;
  };

  const displayBoard = renderBoard();

  if (!isPlaying && !currentPiece) {
    return (
      <div className="flex flex-col items-center gap-6">
        <div className="text-2xl font-bold text-gray-800 mb-4">俄罗斯方块</div>
        <button
          onClick={initGame}
          className="px-8 py-4 bg-blue-500 text-white text-xl rounded-lg hover:bg-blue-600 transition-colors"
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
          等级: <span className="font-bold">{level}</span>
        </div>
        <div className="bg-gray-100 px-4 py-2 rounded-lg">
          时间: <span className="font-bold">{formatTime(time)}</span>
        </div>
      </div>

      <div className="flex gap-8">
        <div
          ref={boardRef}
          className="grid gap-px bg-gray-800 p-px rounded"
          style={{ gridTemplateColumns: `repeat(${BOARD_WIDTH}, 1fr)` }}
        >
          {displayBoard.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`
                  w-6 h-6 sm:w-7 sm:h-7
                  ${cell !== null ? TETROMINO_COLORS[cell] : 'bg-gray-900'}
                `}
              />
            ))
          )}
        </div>

        <div className="flex flex-col gap-4">
          <div className="bg-gray-100 p-4 rounded-lg">
            <div className="text-sm text-gray-600 mb-2">下一个</div>
            {currentPiece && (
              <div className="grid gap-px bg-gray-200 p-px rounded">
                {currentPiece.shape.map((row, y) =>
                  row.map((cell, x) => (
                    <div
                      key={`next-${y}-${x}`}
                      className={`w-6 h-6 ${cell ? TETROMINO_COLORS[currentPiece.index] : 'bg-transparent'}`}
                    />
                  ))
                )}
              </div>
            )}
          </div>

          <div className="text-sm text-gray-600 space-y-1">
            <p>↑ / W - 旋转</p>
            <p>← / A - 左移</p>
            <p>→ / D - 右移</p>
            <p>↓ / S - 下落</p>
          </div>
        </div>
      </div>

      {isGameOver && (
        <div className="text-2xl font-bold text-red-600 mb-4">
          💥 游戏结束！最终分数: {score}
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
