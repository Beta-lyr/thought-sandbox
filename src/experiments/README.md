# 思想实验模块

每个思想实验作为独立模块开发。

## 模块原则

- 各实验之间不得直接相互依赖。
- 游戏核心逻辑应与 UI 和渲染逻辑解耦。
- 游戏规则、状态转换与模拟算法优先使用纯 TypeScript。
- 大型实验及渲染依赖应按需加载。
- 允许不同实验采用不同的表现形式和技术方案。
- 不为尚不存在的需求提前设计通用游戏引擎。

当前已接入两个独立 Demo 模块：`galaxy-echo/`（《星河回响》，Three.js + GLSL）与 `mortal-journey-map/`（《凡人行迹图》，Canvas 2D 古卷水墨舆图），均通过 `registry.ts` 按需懒加载登记并在首页星图对应象限显示真实星标。完整规范见 [docs/design-system-and-architecture.md](../../docs/design-system-and-architecture.md)。
