import { Sudoku } from '@/components/sudoku/Sudoku';

export const metadata = {
  title: '数独 - 网页小游戏',
  description: '经典数独益智游戏',
};

export default function SudokuPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            数独
          </h1>
          <p className="text-gray-500 mt-2">
            填充数字 1-9，使每行、每列和每个 3x3 宫格都包含所有数字
          </p>
        </div>

        <Sudoku />
      </div>
    </main>
  );
}
