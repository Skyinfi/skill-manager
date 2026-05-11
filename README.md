# SkillHub

桌面端 AI Agent 技能（Skill）管理工具，基于 Tauri 2.0 + React 19 + TypeScript 构建，支持 Windows 和 macOS。

## 功能概览

- **Agent 管理** — 创建、编辑、删除、启停、排序多个 AI Agent
- **Skill 管理** — 为每个 Agent 创建、编辑、启用/禁用、测试运行各类技能
- **本地持久化** — Skill 配置以 SKILL.md 文件格式保存到本地磁盘，便于人工阅读和 AI 解析
- **实时搜索与过滤** — 按名称、描述、标签搜索，按分类过滤
- **测试运行** — 内置 mock 模式，可直接测试 Skill 执行效果

## 技术栈

| 层次 | 技术 | 版本 |
|------|------|------|
| 桌面框架 | Tauri | 2.x |
| 前端框架 | React | 19.x |
| 语言 | TypeScript | ~5.8 |
| 状态管理 | Zustand | 5.x |
| YAML 解析 | yaml | 2.x |
| 构建工具 | Vite | 7.x |
| 后端 | Rust | — |

## 项目结构

```
skill-manager/
├── src/                        # React 前端
│   ├── main.tsx                # 入口
│   ├── App.tsx                 # 根组件，主布局
│   ├── types/                  # TypeScript 类型定义
│   ├── store/                  # Zustand 状态管理（含 persist）
│   ├── lib/                    # 工具函数（tauri 封装、skillParser、skillParam）
│   ├── hooks/                  # 自定义 Hooks
│   ├── components/             # UI 组件
│   │   ├── AgentSidebar/       # Agent 侧栏
│   │   ├── SkillGrid/          # Skill 卡片网格
│   │   ├── SkillDetail/        # Skill 详情面板
│   │   ├── modals/             # 弹窗（新建/编辑 Skill）
│   │   └── common/             # 通用组件（Button、Modal 等）
│   └── styles/                 # 全局样式与设计 token
├── src-tauri/                  # Rust/Tauri 后端
│   ├── src/                    # Rust 源码（Tauri 命令）
│   ├── Cargo.toml
│   └── tauri.conf.json
├── package.json
└── vite.config.ts
```

## 开发

### 环境要求

- [Node.js](https://nodejs.org/) >= 18
- [Rust](https://rustup.rs/) 工具链
- [Tauri CLI](https://tauri.app/start/prerequisites/) 系统依赖

### 安装依赖

```bash
npm install
```

### 启动开发模式

```bash
npm run tauri dev
```

同时启动前端 Vite 开发服务器和 Tauri 桌面窗口，支持热更新。

### 构建生产包

```bash
npm run tauri build
```

产物输出到 `src-tauri/target/release/bundle/`：
- Windows → `.msi` / `.exe`
- macOS → `.dmg` / `.app`

### 其他命令

```bash
npm run dev          # 仅启动前端开发服务器
npm run build        # 仅构建前端（tsc + vite build）
npm run preview      # 预览构建产物
```

## 数据格式

Skill 在磁盘上以 Markdown 文件（SKILL.md）保存，包含 YAML frontmatter 和正文：

```markdown
---
name: 网络搜索
version: 1.0.0
category: retrieval
status: active
tags: [Web, 实时]
---

# 网络搜索

通过搜索引擎实时检索互联网信息...

## 参数配置
| 参数 Key | 类型 | 默认值 | 说明 |
|---|---|---|---|
| max_results | number | 10 | 最大返回结果数 |
```

## 推荐 IDE

- [VS Code](https://code.visualstudio.com/) + [Tauri](https://marketplace.visualstudio.com/items?itemName=tauri-apps.tauri-vscode) + [rust-analyzer](https://marketplace.visualstudio.com/items?itemName=rust-lang.rust-analyzer)
