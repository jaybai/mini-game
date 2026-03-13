工程总结分析
📋 项目概述
这是一个 Next.js 14 类型的演示/练习项目，包含多个经典游戏和交互式应用的实现。项目使用现代前端技术栈构建。
🛠 技术栈
类别	技术
框架	Next.js 14 (App Router)
语言	TypeScript
样式	Tailwind CSS
测试	Vitest + React Testing Library
包管理	pnpm
代码质量	ESLint + Prettier
📁 项目结构
src/
├── app/                   # Next.js 14 App Router 页面
│   ├── page.tsx          # 首页
│   ├── layout.tsx        # 根布局
│   ├── globals.css       # 全局样式
│   ├── fonts/            # 字体资源
│   ├── 2048/             # 2048 游戏
│   ├── sheep/            # 赶羊游戏
│   ├── sliding-puzzle/   # 滑块拼图
│   ├── snake/            # 贪吃蛇
│   ├── sudoku/           # 数独
│   └── tetris/           # 俄罗斯方块
├── components/           # 可复用组件 (按游戏模块组织)
│   ├── 2048/
│   ├── sheep/
│   ├── sliding-puzzle/
│   ├── snake/
│   ├── sudoku/
│   └── tetris/
├── lib/                  # 工具函数
└── test/                 # 测试配置
🎮 项目特点
这是一个游戏合集项目，包含以下游戏实现：
1. 2048 - 数字合成游戏
2. Sliding Puzzle - 滑块拼图
3. Snake - 贪吃蛇
4. Sudoku - 数独
5. Tetris - 俄罗斯方块
6. Sheep - 赶羊游戏
📦 依赖分析
生产依赖 (极少):
- next: 14.2.35
- react: ^18
- react-dom: ^18
开发依赖 (完整):
- 测试: vitest, @testing-library/*, jsdom
- 代码质量: eslint, prettier, eslint-config-prettier
- TypeScript: @types/node, @types/react, @types/react-dom
🎯 编码规范
项目有严格的编码规范（见 AGENTS.md）:
- 使用 @/ 绝对导入
- 导入顺序: 外部库 → 内部模块 → 相对导入
- 使用 Prettier 格式化（行长度 ≤100，单引号，分号，2 空格缩进）
- 函数必须有显式返回类型
- 避免使用 any，使用 unknown
🚀 可用命令
pnpm dev        # 开发服务器 (localhost:3000)
pnpm build      # 生产构建
pnpm start      # 启动生产服务器
pnpm test       # 测试 (watch 模式)
pnpm test:run   # 测试 (单次运行)
pnpm lint       # ESLint 检查
pnpm format     # Prettier 格式化
📊 项目规模
- 框架成熟度高（Next.js 14 最佳实践）
- 结构清晰（按游戏模块划分）
- 代码量较小（示例级项目）
- 测试配置完整
这是一个学习/演示型 Next.js 项目，适合作为游戏开发练习或 UI 组件展示。