# Flappy Bird (TypeScript + Canvas)

纯 H5 Canvas + TypeScript 实现的 Flappy Bird 高标准复刻项目，满足前端开发实习生技术测试的工程化交付要求。

## 1. 技术栈

- TypeScript（严格模式）
- HTML5 Canvas 2D
- 无框架、无游戏引擎

## 2. 项目结构

```text
flappy-bird-ts-canvas/
├─ index.html
├─ config.ts
├─ main.ts
├─ game.ts
├─ bird.ts
├─ pipe.ts
├─ package.json
├─ tsconfig.json
└─ dist/              # TypeScript 编译输出
```

模块职责：

- `main.ts`：应用入口、Canvas 初始化、游戏生命周期
- `game.ts`：主循环、状态机（Ready/Playing/GameOver）、渲染与 UI
- `bird.ts`：小鸟物理（重力/跳跃）、姿态旋转、命中盒
- `pipe.ts`：管道生成/滚动/销毁、计分、AABB 碰撞
- `config.ts`：核心参数统一管理（`gravity`、`jumpForce`、`pipeSpeed`、`gapSize` 等）

## 3. 本地运行

### 3.1 安装依赖

```bash
npm install
```

### 3.2 编译 TypeScript

```bash
npm run build
```

编译后会生成 `dist/*.js`，`index.html` 通过 `<script type="module" src="./dist/main.js">` 直接加载。

### 3.3 启动静态服务器（任选其一）

方式 A（Node 环境）：

```bash
npx serve .
```

方式 B（VSCode / Cursor Live Server）：

- 右键 `index.html` 使用 Live Server 打开。

> 注意：建议通过静态服务器访问，避免某些环境下的本地文件跨模块加载限制。

## 4. 操作说明

- PC：鼠标点击画布 / 空格键
- 手机：点击屏幕（触摸）
- 开始：Ready 状态点击开始
- 重开：Game Over 后点击或空格重新开始

## 5. 还原与体验特性

- 抛物线跳跃：瞬时上冲 + 重力下坠
- 精确 AABB 碰撞：撞管道/地面/顶部立即结束
- 无限管道系统：随机高度 + 左移 + 出屏销毁
- 响应式竖屏适配：移动端与 PC 自适应显示
- 小鸟自动旋转：上升抬头、下落俯冲
- 得分跳动动画
- 碰撞轻微屏幕震动

## 6. 参数调优

所有核心手感参数在 `config.ts` 中统一维护，可快速微调：

- `gravity`
- `jumpForce`
- `pipeSpeed`
- `gapSize`
- `pipeSpawnInterval`
- `maxFallSpeed`

## 7. 部署到 Vercel

这是纯静态前端项目，可零后端部署。

### 7.1 方式一：Vercel Dashboard

1. 将项目推送到 GitHub 仓库（建议仓库根目录为 `flappy-bird-ts-canvas`，或设置 Root Directory）。
2. 在 Vercel 中导入该仓库。
3. Build Command 填：`npm run build`
4. Output Directory 填：`.`（根目录，`index.html` 在根目录）
5. 点击 Deploy。

### 7.2 方式二：vercel.json（可选）

如需更明确配置，可在项目根目录新增：

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "."
}
```

## 8. 部署到 GitHub Pages

可用最简单静态托管方式：

1. 确保已执行 `npm run build`，`dist` 已生成。
2. 推送整个项目到 GitHub。
3. 仓库 `Settings -> Pages`：
   - Source 选 `Deploy from a branch`
   - Branch 选 `main`（或你的分支）+ `/root`
4. 保存后等待 Pages 生成站点链接。

> 因为 `index.html` 与 `dist/` 使用相对路径，GitHub Pages 可直接访问。

## 9. 技术测试要求对应说明

- [x] 纯 H5 Canvas + TypeScript，无框架
- [x] 模块化结构（主循环/物理/管道/UI 状态）
- [x] 核心参数集中在 `config.ts`
- [x] 抛物线跳跃物理手感
- [x] AABB 碰撞检测
- [x] 无限管道与内存安全销毁
- [x] PC + 手机交互
- [x] 响应式竖屏适配
- [x] 旋转、得分动画、碰撞震动体验增强

---

如需进一步贴近原版，可继续做三项进阶优化：

1. 加入像素风精灵图与音效（wing/hit/point/die）
2. 分离前景地面滚动层和远景云层
3. 引入固定时间步长（Fixed Timestep）进一步提升不同帧率一致性
