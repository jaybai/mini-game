import Link from 'next/link';

const games = [
  {
    id: 'sheep',
    name: '羊了个羊',
    description: '经典三消卡牌游戏',
    icon: '🐑',
    color: 'from-gray-200 to-gray-400',
  },
  {
    id: 'sudoku',
    name: '数独',
    description: '经典数字填充益智游戏',
    icon: '9️⃣',
    color: 'from-indigo-400 to-blue-600',
  },
  {
    id: 'sliding-puzzle',
    name: '数字华容道',
    description: '经典滑动拼图游戏',
    icon: '🔀',
    color: 'from-blue-400 to-blue-600',
  },
  {
    id: '2048',
    name: '2048',
    description: '数字合成消除游戏',
    icon: '🎯',
    color: 'from-amber-400 to-orange-500',
  },
  {
    id: 'tetris',
    name: '俄罗斯方块',
    description: '经典方块消除游戏',
    icon: '🧱',
    color: 'from-purple-400 to-pink-500',
  },
  {
    id: 'snake',
    name: '贪吃蛇',
    description: '经典贪吃蛇游戏',
    icon: '🐍',
    color: 'from-green-400 to-emerald-600',
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            网页小游戏
          </h1>
          <p className="text-lg text-gray-600">精选休闲小游戏，随时随地放松一下</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {games.map((game) => (
            <Link
              key={game.id}
              href={`/${game.id}`}
              className="group bg-white rounded-2xl p-6 shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200 hover:-translate-y-1"
            >
              <div
                className={`w-14 h-14 rounded-xl bg-gradient-to-br ${game.color} flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform`}
              >
                {game.icon}
              </div>
              <h2 className="text-xl font-semibold text-gray-800 mb-1 group-hover:text-blue-600 transition-colors">
                {game.name}
              </h2>
              <p className="text-gray-500 text-sm">{game.description}</p>
            </Link>
          ))}
        </div>

        <div className="text-center mt-12 text-gray-400 text-sm">
          <p>更多游戏正在开发中...</p>
        </div>
      </div>
    </main>
  );
}
