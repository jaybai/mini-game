'use client';

import { useState, useEffect, useCallback } from 'react';

const CARD_TYPES = [
  { id: 'sheep', emoji: '🐑', color: 'bg-gray-200' },
  { id: 'grass', emoji: '🌿', color: 'bg-green-200' },
  { id: 'flower', emoji: '🌸', color: 'bg-pink-200' },
  { id: 'cloud', emoji: '☁️', color: 'bg-blue-200' },
  { id: 'mushroom', emoji: '🍄', color: 'bg-red-200' },
  { id: 'cabbage', emoji: '🥬', color: 'bg-lime-200' },
  { id: 'barrel', emoji: '🪣', color: 'bg-amber-200' },
];

type CardType = (typeof CARD_TYPES)[number];
type GridCell = CardType | null;
type Grid = GridCell[][];
type Slot = CardType[];

interface SheepGameProps {
  initialSeed?: number;
}

export function SheepGame({ initialSeed }: SheepGameProps) {
  const [grid, setGrid] = useState<Grid>([]);
  const [slot, setSlot] = useState<Slot>([]);
  const [score, setScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [isLost, setIsLost] = useState(false);

  const generateLevel = useCallback(() => {
    const cols = 9;
    const rows = 10;

    const activeCells: boolean[][] = [
      [true, true, true, true, true, true, true, true, true],
      [true, true, true, true, true, true, true, true, true],
      [true, true, true, true, true, true, true, true, true],
      [true, true, true, true, true, true, true, true, true],
      [true, true, true, true, true, true, true, true, true],
      [true, true, true, true, true, true, true, true, true],
      [true, true, true, true, true, true, true, true, true],
      [true, true, true, true, true, true, true, true, true],
      [true, true, true, true, true, true, true, true, true],
      [false, true, true, true, true, true, true, true, false],
    ];

    const positions: { row: number; col: number }[] = [];
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (activeCells[row][col]) {
          positions.push({ row, col });
        }
      }
    }

    const cardsPerType = 36;
    const totalCards = positions.length;

    const deck: CardType[] = [];
    for (let i = 0; i < cardsPerType; i++) {
      CARD_TYPES.forEach((type) => {
        deck.push(type);
      });
    }

    const shuffledDeck = shuffleArray(deck, initialSeed || Date.now());

    const topPositions = positions.filter((p) => p.row <= 2).sort(() => Math.random() - 0.5);

    const newGrid: Grid = Array.from({ length: rows }, () => Array(cols).fill(null));

    const usedDeck: CardType[] = [];
    let deckIndex = 0;

    for (let i = 0; i < shuffledDeck.length && usedDeck.length < totalCards; i++) {
      usedDeck.push(shuffledDeck[i]);
    }

    const cardPool = [...usedDeck];
    const groupedByType: Record<string, CardType[]> = {};
    cardPool.forEach((card) => {
      if (!groupedByType[card.id]) groupedByType[card.id] = [];
      groupedByType[card.id].push(card);
    });

    const availableTopPositions = [...topPositions];
    const availableOtherPositions = positions
      .filter((p) => p.row > 2)
      .sort(() => Math.random() - 0.5);

    for (const type of CARD_TYPES) {
      const cardsOfType = groupedByType[type.id] || [];
      const tripletCount = Math.floor(cardsOfType.length / 3);

      for (let t = 0; t < tripletCount; t++) {
        if (availableTopPositions.length > 0) {
          const pos = availableTopPositions.pop()!;
          newGrid[pos.row][pos.col] = type;
        }
        if (availableTopPositions.length > 0) {
          const pos = availableTopPositions.pop()!;
          newGrid[pos.row][pos.col] = type;
        }
        if (availableTopPositions.length > 0) {
          const pos = availableTopPositions.pop()!;
          newGrid[pos.row][pos.col] = type;
        }
      }

      const remainingCards = cardsOfType.filter(
        (c) => !Object.values(newGrid).some((row) => row.includes(c))
      );
      remainingCards.forEach((card) => {
        if (availableOtherPositions.length > 0) {
          const pos = availableOtherPositions.pop()!;
          newGrid[pos.row][pos.col] = card;
        }
      });
    }

    const remainingPositions = [...availableTopPositions, ...availableOtherPositions];
    remainingPositions.forEach((pos) => {
      if (deckIndex < usedDeck.length && !newGrid[pos.row][pos.col]) {
        newGrid[pos.row][pos.col] = usedDeck[deckIndex++];
      }
    });

    return newGrid;
  }, [initialSeed]);

  const initGame = useCallback(() => {
    const newGrid = generateLevel();
    setGrid(newGrid);
    setSlot([]);
    setScore(0);
    setIsPlaying(true);
    setIsWon(false);
    setIsLost(false);
  }, [generateLevel]);

  const getCardPosition = useCallback(
    (row: number, col: number) => {
      const cardWidth = 44;
      const cardHeight = 44;
      const margin = 8;
      const containerWidth = 360;
      const containerHeight = 380;

      const randomSeed = (row * 9 + col) * 12345 + (initialSeed || 0);
      const randomX1 = ((randomSeed * 9301 + 49297) % 233280) / 233280;
      const randomX2 = ((randomSeed * 12345 + 67890) % 233280) / 233280;
      const randomY1 = ((randomSeed * 48271 + 1) % 2147483647) / 2147483647;
      const randomY2 = ((randomSeed * 78901 + 23456) % 2147483647) / 2147483647;

      const baseX = 12 + col * 36;
      const rowPositions = [10, 45, 80, 115, 150, 185, 220, 255, 290, 325];
      const baseY = rowPositions[row] || row * 35;

      const offsetX = (randomX1 - 0.5) * 28 + (col % 2 === 0 ? 10 : -10) + (randomX2 - 0.5) * 8;
      const offsetY = (randomY1 - 0.5) * 30 + (randomY2 - 0.5) * 10;

      let x = baseX + offsetX;
      let y = baseY + offsetY;

      x = Math.max(margin, Math.min(x, containerWidth - cardWidth - margin));
      y = Math.max(margin, Math.min(y, containerHeight - cardHeight - margin));

      return { x, y, width: cardWidth, height: cardHeight, row, col };
    },
    [initialSeed]
  );

  const isRectOverlap = (
    r1: { x: number; y: number; width: number; height: number },
    r2: { x: number; y: number; width: number; height: number }
  ) => {
    return !(
      r1.x + r1.width <= r2.x ||
      r2.x + r2.width <= r1.x ||
      r1.y + r1.height <= r2.y ||
      r2.y + r2.height <= r1.y
    );
  };

  const isCardCovered = useCallback(
    (row: number, col: number): boolean => {
      if (!grid[row] || grid[row][col] === null) return false;

      const currentCard = getCardPosition(row, col);
      const currentLayer = row;

      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          if (grid[r][c] === null) continue;
          if (r === row && c === col) continue;

          const otherCard = getCardPosition(r, c);
          const otherLayer = r;

          if (otherLayer > currentLayer && isRectOverlap(currentCard, otherCard)) {
            return true;
          }
        }
      }

      return false;
    },
    [grid, getCardPosition]
  );

  const isCardSelectable = useCallback(
    (row: number, col: number): boolean => {
      if (isCardCovered(row, col)) return false;
      if (slot.length >= 7) return false;
      return true;
    },
    [isCardCovered, slot.length]
  );

  const checkMatches = (currentSlot: Slot, currentGrid: Grid) => {
    const counts: Record<string, number> = {};
    currentSlot.forEach((card) => {
      counts[card.id] = (counts[card.id] || 0) + 1;
    });

    const matches = Object.entries(counts).filter(([, count]) => count >= 3);

    if (matches.length > 0) {
      const [matchedType] = matches[0];

      let removedCount = 0;
      const filteredSlot: Slot = [];
      for (const card of currentSlot) {
        if (card.id === matchedType && removedCount < 3) {
          removedCount++;
        } else {
          filteredSlot.push(card);
        }
      }

      setSlot(filteredSlot);
      setScore((s) => s + 100);

      const isGridEmpty = currentGrid.every((row) => row.every((cell) => cell === null));
      const isSlotEmpty = filteredSlot.length === 0;

      if (isGridEmpty && isSlotEmpty) {
        setIsWon(true);
        setIsPlaying(false);
      }
    } else {
      if (currentSlot.length >= 7) {
        const slotCounts: Record<string, number> = {};
        currentSlot.forEach((card) => {
          slotCounts[card.id] = (slotCounts[card.id] || 0) + 1;
        });

        const hasPossibleMatch = Object.values(slotCounts).some((count) => count >= 3);

        if (!hasPossibleMatch) {
          setIsLost(true);
          setIsPlaying(false);
        }
      }
    }
  };

  const handleCardClick = useCallback(
    (row: number, col: number) => {
      if (!isPlaying || isWon || isLost) return;
      if (!isCardSelectable(row, col)) return;
      if (slot.length >= 7) return;

      const card = grid[row][col];
      if (!card) return;

      const newSlot = [...slot, card];
      setSlot(newSlot);

      const newGrid = grid.map((r) => [...r]);
      newGrid[row][col] = null;
      setGrid(newGrid);

      checkMatches(newSlot, newGrid);
    },
    [grid, slot, isPlaying, isWon, isLost, isCardSelectable]
  );

  const shuffleArray = <T,>(array: T[], seed: number): T[] => {
    const shuffled = [...array];
    let currentIndex = shuffled.length;

    const random = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    while (currentIndex !== 0) {
      const randomIndex = Math.floor(random() * currentIndex);
      currentIndex--;
      [shuffled[currentIndex], shuffled[randomIndex]] = [
        shuffled[randomIndex],
        shuffled[currentIndex],
      ];
    }
    return shuffled;
  };

  useEffect(() => {
    initGame();
  }, [initGame]);

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex gap-6 text-lg">
        <div className="bg-gray-100 px-4 py-2 rounded-lg">
          分数: <span className="font-bold">{score}</span>
        </div>
        <div className="bg-gray-100 px-4 py-2 rounded-lg">
          卡槽: <span className="font-bold">{slot.length}/7</span>
        </div>
      </div>

      <div
        className="relative bg-amber-100 p-4 rounded-xl shadow-lg"
        style={{ width: '400px', height: '450px' }}
      >
        {grid.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            if (!cell) return null;

            const isCovered = isCardCovered(rowIndex, colIndex);

            const cardWidth = 44;
            const cardHeight = 44;
            const containerWidth = 360;
            const containerHeight = 380;
            const margin = 8;

            const randomSeed = (rowIndex * 9 + colIndex) * 12345 + (initialSeed || 0);
            const randomX1 = ((randomSeed * 9301 + 49297) % 233280) / 233280;
            const randomX2 = ((randomSeed * 12345 + 67890) % 233280) / 233280;
            const randomY1 = ((randomSeed * 48271 + 1) % 2147483647) / 2147483647;
            const randomY2 = ((randomSeed * 78901 + 23456) % 2147483647) / 2147483647;

            const baseX = 12 + colIndex * 36;
            const rowPositions = [10, 45, 80, 115, 150, 185, 220, 255, 290, 325];
            const baseY = rowPositions[rowIndex] || rowIndex * 35;

            const offsetX =
              (randomX1 - 0.5) * 28 + (colIndex % 2 === 0 ? 10 : -10) + (randomX2 - 0.5) * 8;
            const offsetY = (randomY1 - 0.5) * 30 + (randomY2 - 0.5) * 10;

            let x = baseX + offsetX;
            let y = baseY + offsetY;

            x = Math.max(margin, Math.min(x, containerWidth - cardWidth - margin));
            y = Math.max(margin, Math.min(y, containerHeight - cardHeight - margin));

            return (
              <div
                key={`${rowIndex}-${colIndex}`}
                onClick={() => handleCardClick(rowIndex, colIndex)}
                className={`
                  absolute flex items-center justify-center
                  text-2xl rounded-md shadow-sm
                  border-2 border-black
                  transition-all duration-150
                  ${
                    isCovered
                      ? 'cursor-not-allowed'
                      : 'cursor-pointer hover:scale-110 active:scale-95'
                  }
                  ${cell.color}
                `}
                style={{
                  left: `${x}px`,
                  top: `${y}px`,
                  width: `${cardWidth}px`,
                  height: `${cardHeight}px`,
                  zIndex: rowIndex * 10,
                }}
              >
                {cell.emoji}
              </div>
            );
          })
        )}
      </div>

      <div
        className="flex gap-2 p-3 bg-gray-200 rounded-xl items-center justify-center shadow-inner"
        style={{ width: '400px', minHeight: '70px' }}
      >
        {slot.map((card, index) => (
          <div
            key={index}
            className={`
              w-12 h-12 flex items-center justify-center
              text-2xl rounded-md shadow-md
              ${card.color}
              transform hover:scale-110 transition-transform
            `}
          >
            {card.emoji}
          </div>
        ))}
        {slot.length === 0 && <span className="text-gray-400 text-sm">点击卡片添加到卡槽</span>}
        {Array.from({ length: 7 - slot.length }).map((_, i) => (
          <div
            key={`empty-${i}`}
            className="w-12 h-12 border-2 border-dashed border-gray-300 rounded-md"
          />
        ))}
      </div>

      <div className="flex gap-4">
        <button
          onClick={initGame}
          className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
        >
          {isWon || isLost ? '再玩一局' : '重新开始'}
        </button>
      </div>

      {isWon && <div className="text-2xl font-bold text-green-600 mb-4">🎉 恭喜过关！</div>}

      {isLost && <div className="text-2xl font-bold text-red-600 mb-4">💥 游戏失败！卡槽已满</div>}

      <div className="text-sm text-gray-600 text-center">
        <p>点击上方卡片将其放入卡槽</p>
        <p>卡槽中凑齐3个相同卡片即可消除</p>
        <p>清空所有卡片获胜，卡槽满7个且无法消除则失败</p>
      </div>
    </div>
  );
}
