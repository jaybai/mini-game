'use client';

import { useState, useCallback, useEffect } from 'react';

type Cell = {
  value: number | null;
  fixed: boolean;
  error: boolean;
  candidates: number[];
};

type Difficulty = 'easy' | 'medium' | 'hard';
type InputMode = 'value' | 'note';

function generateSudoku(difficulty: Difficulty): Cell[][] {
  const solution = generateSolution();
  const puzzle = JSON.parse(JSON.stringify(solution)) as number[][];

  const cellsToRemove = difficulty === 'easy' ? 35 : difficulty === 'medium' ? 45 : 55;

  let count = 0;
  while (count < cellsToRemove) {
    const row = Math.floor(Math.random() * 9);
    const col = Math.floor(Math.random() * 9);
    if (puzzle[row][col] !== 0) {
      puzzle[row][col] = 0;
      count++;
    }
  }

  const board = puzzle.map((row) =>
    row.map((value) => ({
      value: value === 0 ? null : value,
      fixed: value !== 0,
      error: false,
      candidates: [] as number[],
    }))
  );

  return board;
}

function generateSolution(): number[][] {
  const grid: number[][] = Array(9)
    .fill(null)
    .map(() => Array(9).fill(0));
  fillGrid(grid);
  return grid;
}

function fillGrid(grid: number[][]): boolean {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        const nums = shuffleArray([1, 2, 3, 4, 5, 6, 7, 8, 9]);
        for (const num of nums) {
          if (isValid(grid, row, col, num)) {
            grid[row][col] = num;
            if (fillGrid(grid)) {
              return true;
            }
            grid[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

function isValid(grid: number[][], row: number, col: number, num: number): boolean {
  for (let i = 0; i < 9; i++) {
    if (grid[row][i] === num) return false;
  }
  for (let i = 0; i < 9; i++) {
    if (grid[i][col] === num) return false;
  }
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (grid[boxRow + i][boxCol + j] === num) return false;
    }
  }
  return true;
}

function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function getRelatedUsedNumbers(board: Cell[][], row: number, col: number): number[] {
  const result: number[] = [];

  for (let c = 0; c < 9; c++) {
    const val = board[row][c]?.value;
    if (val !== null && val !== undefined && !result.includes(val)) {
      result.push(val);
    }
  }

  for (let r = 0; r < 9; r++) {
    const val = board[r][col]?.value;
    if (val !== null && val !== undefined && !result.includes(val)) {
      result.push(val);
    }
  }

  const startRow = Math.floor(row / 3) * 3;
  const startCol = Math.floor(col / 3) * 3;
  for (let r = startRow; r < startRow + 3; r++) {
    for (let c = startCol; c < startCol + 3; c++) {
      const val = board[r][c]?.value;
      if (val !== null && val !== undefined && !result.includes(val)) {
        result.push(val);
      }
    }
  }

  return result;
}

function updateCandidatesForRelatedCells(
  board: Cell[][],
  row: number,
  col: number,
  num: number
): Cell[][] {
  const newBoard = board.map((r) => r.map((c) => ({ ...c, candidates: [...c.candidates] })));

  for (let i = 0; i < 9; i++) {
    if (!newBoard[row][i].fixed && newBoard[row][i].value === null) {
      newBoard[row][i].candidates = newBoard[row][i].candidates.filter((c) => c !== num);
    }
  }

  for (let i = 0; i < 9; i++) {
    if (!newBoard[i][col].fixed && newBoard[i][col].value === null) {
      newBoard[i][col].candidates = newBoard[i][col].candidates.filter((c) => c !== num);
    }
  }

  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const r = boxRow + i;
      const c = boxCol + j;
      if (!newBoard[r][c].fixed && newBoard[r][c].value === null) {
        newBoard[r][c].candidates = newBoard[r][c].candidates.filter((n) => n !== num);
      }
    }
  }

  return newBoard;
}

export function Sudoku() {
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [board, setBoard] = useState<Cell[][]>(() => generateSudoku('easy'));
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [inputMode, setInputMode] = useState<InputMode>('value');
  const [highlightedNumber, setHighlightedNumber] = useState<number | null>(null);
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && !isComplete) {
      interval = setInterval(() => {
        setTime((t) => t + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning, isComplete]);

  const startNewGame = useCallback(() => {
    const newBoard = generateSudoku(difficulty);
    setBoard(newBoard);
    setSelectedCell(null);
    setInputMode('value');
    setTime(0);
    setIsRunning(true);
    setIsComplete(false);
  }, [difficulty]);

  const handleCellClick = (row: number, col: number) => {
    if (isComplete) return;

    const cell = board[row][col];

    // 如果点击的是题目数字格子（fixed且有值）
    if (cell.fixed && cell.value !== null) {
      // 如果点击的是当前已高亮的数字，取消高亮
      if (highlightedNumber === cell.value) {
        setHighlightedNumber(null);
      } else {
        // 否则高亮该数字
        setHighlightedNumber(cell.value);
      }
      return;
    }

    // 普通格子选中逻辑
    if (!cell.fixed) {
      setSelectedCell({ row, col });
    }
  };

  const handleNoteClick = (num: number) => {
    if (!selectedCell || isComplete) return;
    const { row, col } = selectedCell;
    if (board[row][col].fixed) return;

    const newBoard = board.map((r) => r.map((c) => ({ ...c, candidates: [...c.candidates] })));

    // 答案和候选互斥：填入候选时，先清除答案
    if (newBoard[row][col].value !== null) {
      newBoard[row][col].value = null;
    }

    const candidateIndex = newBoard[row][col].candidates.indexOf(num);
    if (candidateIndex >= 0) {
      newBoard[row][col].candidates.splice(candidateIndex, 1);
    } else {
      newBoard[row][col].candidates.push(num);
      newBoard[row][col].candidates.sort((a, b) => a - b);
    }

    setBoard(newBoard);
  };

  const handleNumberInput = (num: number) => {
    if (!selectedCell || isComplete) return;
    const { row, col } = selectedCell;
    if (board[row][col].fixed) return;

    const cell = board[row][col];

    if (inputMode === 'note') {
      handleNoteClick(num);
      return;
    }

    if (cell.candidates.includes(num)) {
      const newBoard = board.map((r) => r.map((c) => ({ ...c, candidates: [...c.candidates] })));
      newBoard[row][col].value = num;
      newBoard[row][col].candidates = [];

      const updatedBoard = updateCandidatesForRelatedCells(newBoard, row, col, num);
      setBoard(updatedBoard);

      checkCompletion(updatedBoard);
      return;
    }

    const newBoard = board.map((r) => r.map((c) => ({ ...c, candidates: [...c.candidates] })));
    newBoard[row][col].value = num;
    newBoard[row][col].candidates = [];

    const updatedBoard = updateCandidatesForRelatedCells(newBoard, row, col, num);
    setBoard(updatedBoard);

    checkCompletion(updatedBoard);
  };

  const handleDelete = () => {
    if (!selectedCell || isComplete) return;
    const { row, col } = selectedCell;
    if (board[row][col].fixed) return;

    const newBoard = board.map((r) => r.map((c) => ({ ...c, candidates: [...c.candidates] })));
    newBoard[row][col].value = null;
    setBoard(newBoard);
  };

  const handleClearNotes = () => {
    if (!selectedCell || isComplete) return;
    const { row, col } = selectedCell;
    if (board[row][col].fixed) return;

    const newBoard = board.map((r) => r.map((c) => ({ ...c, candidates: [...c.candidates] })));
    newBoard[row][col].candidates = [];
    setBoard(newBoard);
  };

  const checkCompletion = (currentBoard: Cell[][]) => {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (currentBoard[row][col].value === null) return;
      }
    }

    const isValidBoard = validateBoard(currentBoard);
    if (isValidBoard) {
      setIsComplete(true);
      setIsRunning(false);
    }
  };

  const validateBoard = (currentBoard: Cell[][]): boolean => {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        const value = currentBoard[row][col].value;
        if (value === null) return false;

        currentBoard[row][col].value = null;
        const isValid = isValidGrid(currentBoard, row, col, value);
        currentBoard[row][col].value = value;

        if (!isValid) return false;
      }
    }
    return true;
  };

  const isValidGrid = (grid: Cell[][], row: number, col: number, num: number): boolean => {
    for (let i = 0; i < 9; i++) {
      if (grid[row][i].value === num && i !== col) return false;
    }
    for (let i = 0; i < 9; i++) {
      if (grid[i][col].value === num && i !== row) return false;
    }
    const boxRow = Math.floor(row / 3) * 3;
    const boxCol = Math.floor(col / 3) * 3;
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        if (
          grid[boxRow + i][boxCol + j].value === num &&
          (boxRow + i !== row || boxCol + j !== col)
        ) {
          return false;
        }
      }
    }
    return true;
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getCellClass = (row: number, col: number, cell: Cell): string => {
    const isSelected = selectedCell?.row === row && selectedCell?.col === col;
    const isRelated =
      selectedCell &&
      (selectedCell.row === row ||
        selectedCell.col === col ||
        (Math.floor(selectedCell.row / 3) === Math.floor(row / 3) &&
          Math.floor(selectedCell.col / 3) === Math.floor(col / 3)));

    // 判断是否应该高亮（数字等于 highlightedNumber）
    const shouldHighlight = highlightedNumber !== null && cell.value === highlightedNumber;

    let baseClass =
      'w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center text-lg sm:text-xl font-semibold rounded transition-all duration-150 ';

    if (cell.fixed) {
      baseClass += 'bg-slate-200 text-slate-800 ';
    } else {
      baseClass += 'bg-white text-blue-600 cursor-pointer hover:bg-blue-50 ';
    }

    // 高亮样式
    if (shouldHighlight && !cell.fixed) {
      baseClass += 'bg-yellow-200 ';
    }

    if (isSelected) {
      baseClass += 'ring-2 ring-blue-500 ring-inset bg-blue-100 ';
    } else if (isRelated && !cell.fixed) {
      baseClass += 'bg-blue-50/50 ';
    }

    if ((row + 1) % 3 === 0 && row < 8) {
      baseClass += 'border-b-2 border-slate-400 ';
    }
    if ((col + 1) % 3 === 0 && col < 8) {
      baseClass += 'border-r-2 border-slate-400 ';
    }

    return baseClass;
  };

  const renderCellContent = (cell: Cell) => {
    if (cell.value !== null) {
      return <span className={cell.fixed ? '' : 'text-blue-600'}>{cell.value}</span>;
    }

    if (cell.candidates.length === 0) {
      return null;
    }

    const noteNumbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const isSelected = selectedCell !== null;

    return (
      <div className="grid grid-cols-3 grid-rows-3 w-full h-full pointer-events-none">
        {noteNumbers.map((num) => (
          <div
            key={num}
            className={`flex items-center justify-center text-[8px] sm:text-[10px] leading-none ${
              cell.candidates.includes(num)
                ? isSelected
                  ? 'text-gray-500'
                  : 'text-gray-400'
                : 'text-transparent'
            }`}
          >
            {num}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-6 p-4 sm:p-8">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as Difficulty)}
          className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="easy">简单</option>
          <option value="medium">中等</option>
          <option value="hard">困难</option>
        </select>

        <div className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-700 font-mono min-w-[80px] text-center">
          {formatTime(time)}
        </div>

        <button
          onClick={startNewGame}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          新游戏
        </button>
      </div>

      {isComplete && (
        <div className="px-6 py-3 bg-green-100 border border-green-300 rounded-lg text-green-700 font-semibold">
          恭喜完成！
        </div>
      )}

      <div className="bg-slate-300 p-1 rounded-lg">
        <div className="grid grid-cols-9 gap-px">
          {board.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                onClick={() => handleCellClick(rowIndex, colIndex)}
                className={getCellClass(rowIndex, colIndex, cell)}
              >
                {renderCellContent(cell)}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="flex gap-2 mb-2">
          <button
            onClick={() => setInputMode('value')}
            disabled={isComplete}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              inputMode === 'value'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            填入答案
          </button>
          <button
            onClick={() => setInputMode('note')}
            disabled={isComplete}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              inputMode === 'note'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            填入候选
          </button>
        </div>

        <div className="grid grid-cols-9 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => {
            const currentCell = selectedCell ? board[selectedCell.row][selectedCell.col] : null;

            // 第一步：计算选中格子在同行/列/宫已存在的数字（不可能填入）
            const relatedNumbers = selectedCell
              ? getRelatedUsedNumbers(board, selectedCell.row, selectedCell.col)
              : [];

            // 不可能填入的数字 → 置灰（不管什么模式）
            const isImpossible = !!(currentCell && relatedNumbers.includes(num));

            // 第二步：已有数据（答案或候选）→ 蓝色高亮
            const isHighlighted = !!(
              currentCell &&
              !currentCell.fixed &&
              !isImpossible &&
              (currentCell.value === num || currentCell.candidates.includes(num))
            );

            return (
              <button
                key={num}
                onClick={() => handleNumberInput(num)}
                disabled={isComplete || isImpossible}
                className={`w-10 h-10 sm:w-12 sm:h-12 border rounded-lg text-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                  isImpossible
                    ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                    : isHighlighted
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-blue-50 hover:border-blue-300'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleDelete}
            disabled={isComplete}
            className="px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            清除答案
          </button>
          <button
            onClick={handleClearNotes}
            disabled={isComplete || !selectedCell}
            className="px-4 py-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-700 hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            清除候选
          </button>
        </div>
      </div>
    </div>
  );
}
