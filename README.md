# Agent Showroom

面向 AI Agent 的前端界面展厅：用 React + TypeScript + Tailwind CSS + Framer Motion 做的可交互 Agent 界面范例。纯前端、mock 数据，不接后端。

## 目录

```
components/
  research-run-card/    调研任务可观测面板（3 个 Agent 并行）
```

每个组件一个文件夹，目前各自是独立可运行的 Vite 应用。

## 运行

```bash
cd components/research-run-card
npm install
npm run dev
```

## 组件约定

沿用第一个组件定下的基线，让展厅里的作品保持一致：

- 文件夹用 kebab-case，源码放在 `src/components/<PascalCase>/`
- 拆成入口组件、子组件、hook、`config`、`types`；时间轴、文案、动效参数都放在 `config`
- 纯前端 + mock 数据
- 动效 200–400ms、easeOut，支持 `prefers-reduced-motion`
- 配色：gray-900 / gray-500 / gray-200 / blue-500 / green-600，不用渐变和发光
