export type Board = (number | null)[][];

export interface GameState {
  board: Board;
  size: number;
  moves: number;
  time: number;
  isPlaying: boolean;
  isWon: boolean;
}

export function createBoard(size: number): Board {
  const numbers: number[] = [];
  for (let i = 1; i < size * size; i++) {
    numbers.push(i);
  }
  numbers.push(0);

  const board: Board = [];
  for (let i = 0; i < size; i++) {
    board.push(numbers.slice(i * size, (i + 1) * size));
  }

  return board;
}

function countInversions(arr: (number | null)[]): number {
  let inversions = 0;
  const flat = arr.filter((n): n is number => n !== 0 && n !== null);
  for (let i = 0; i < flat.length; i++) {
    for (let j = i + 1; j < flat.length; j++) {
      if (flat[i] > flat[j]) {
        inversions++;
      }
    }
  }
  return inversions;
}

function findEmptyRow(board: Board): number {
  for (let i = 0; i < board.length; i++) {
    for (let j = 0; j < board[i].length; j++) {
      if (board[i][j] === 0) {
        return i;
      }
    }
  }
  return 0;
}

export function isSolvable(board: Board): boolean {
  const size = board.length;
  const flat = board.flat();
  const inversions = countInversions(flat);

  if (size % 2 === 1) {
    return inversions % 2 === 0;
  } else {
    const emptyRow = findEmptyRow(board);
    const fromBottom = size - emptyRow;
    return (inversions + fromBottom) % 2 === 1;
  }
}

export function shuffleBoard(size: number): Board {
  let board: Board;
  let attempts = 0;
  const maxAttempts = 100;

  do {
    const numbers: number[] = [];
    for (let i = 1; i < size * size; i++) {
      numbers.push(i);
    }
    numbers.push(0);

    for (let i = numbers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [numbers[i], numbers[j]] = [numbers[j], numbers[i]];
    }

    board = [];
    for (let i = 0; i < size; i++) {
      board.push(numbers.slice(i * size, (i + 1) * size));
    }
    attempts++;
  } while (!isSolvable(board) && attempts < maxAttempts);

  return board!;
}

export function moveTile(board: Board, row: number, col: number): Board {
  const size = board.length;
  const newBoard = board.map(r => [...r]);

  let emptyRow = -1;
  let emptyCol = -1;

  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      if (newBoard[i][j] === 0) {
        emptyRow = i;
        emptyCol = j;
        break;
      }
    }
  }

  const isAdjacent =
    (Math.abs(row - emptyRow) === 1 && col === emptyCol) ||
    (Math.abs(col - emptyCol) === 1 && row === emptyRow);

  if (isAdjacent) {
    [newBoard[row][col], newBoard[emptyRow][emptyCol]] = [newBoard[emptyRow][emptyCol], newBoard[row][col]];
  }

  return newBoard;
}

export function checkWin(board: Board): boolean {
  const size = board.length;
  let expected = 1;

  for (let i = 0; i < size; i++) {
    for (let j = 0; j < size; j++) {
      if (i === size - 1 && j === size - 1) {
        if (board[i][j] !== 0) return false;
      } else {
        if (board[i][j] !== expected) return false;
        expected++;
      }
    }
  }

  return true;
}
