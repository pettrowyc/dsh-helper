# v1 头文件契约

[English](headers.md) | 中文

**状态：** 草稿 · **版本：** 0.1 · **范围：** 仅公开 TypeScript 声明

本文说明仓库里的第一批代码：DSH Daily Life 组合包的 v1 头文件。它们在写任何服务商适配器或运行时行为之前，把架构文档停留在文字层面的契约先固定下来。

## 为什么先写头文件

架构基线（M0）已经定下边界和决策。M1 需要一个稳定的公开表面，让 core、连接器包、面向模型的工具和客户端围绕同一套词汇开发。头文件只回答三个问题：

1. `DailyLifeService` 向工具层和客户端暴露什么？
2. 第三方连接器可以依赖什么？
3. 哪些策略、注册表、配置和会话事件形状属于契约？

这次变更没有存储 schema、没有服务商适配器、没有工具注册，也没有 UI。

## 包布局

```
packages/
  connector-kit/   # 面向服务商的 SPI 与共享值类型
  core/            # DailyLifeService、领域记录、策略、注册表、配置
```

依赖规则与架构一致：`core` 依赖 `connector-kit`；`connector-kit` 不依赖本仓库中的任何包。连接器包只导入 `dsh-daily-life-connector-kit`。客户端将来只依赖宿主契约，绝不依赖 core 内部。

两个包目前都是 private，并直接暴露 TypeScript 源码。构建流水线和组合包会在第一版运行时实现时补上。

## 服务表面

`DailyLifeService` 是一个抽象的 Cordis `Service`，注册为 `ctx.dailyLife`。每个公开方法都返回 `DailyResult<T>`；预期内的领域失败是返回值，不是异常。

| 方法 | 模型工具 | 副作用 | 审批 |
|---|---|---|---|
| `search` | `daily_*_search` / `daily_ride_quote` | 无 | 否 |
| `prepare` | `daily_*_prepare` | 本地草稿 + 服务商报价 | 否 |
| `commit` | `daily_commit` | 资金 / 交接 | **是，始终需要** |
| `status` | `daily_status` | 无 | 否 |
| `cancel` | `daily_cancel` | 服务商取消 | 有费用时 |
| `listOrders` | `daily_orders` | 无 | 否 |
| `listAddresses` | `daily_addresses` | 无 | 否 |
| `listPassengers` | `daily_passengers` | 无 | 否 |
| `accountStatus` | `daily_account` | 无 | 否 |

`commit` 只接受草稿 id、预期总额、模型展示过的摘要，以及工具调用上下文。它刻意不接受负载，模型无法在 prepare 与 commit 之间改动已定价的订单。

## 生命周期与依赖

- 构造只注册服务，不做 I/O。
- `[Service.init]` 打开存储域、构建连接器注册表并启动订单监控。失败会让插件加载失败。
- 存储句柄和定时器通过 `ctx.effect` 持有；卸载插件会关闭存储域并停止监控。
- 注入的宿主 seam：`storageDomain`、`credentials`、`approval`、`schedule`。
- 公开调用只在初始化完成后有效。

## 连接器 SPI

`connector-kit` 声明 `Connector`、`ConnectorContext`、能力位、报价与提交输入、统一的服务商状态词汇，以及类型化的 `ConnectorError` 错误码。可选成员只在对应能力声明为 true 时调用。

原始 `ResolvedAddress` 和 `ResolvedPassenger` 只在一次连接器调用期间存在。SPI 明确规定连接器不得保留或记录它们。

## 策略、注册表、配置与事件

- `PolicyEngine.evaluate` 是纯函数，返回 `allow`、`needs_approval` 或带稳定规则 id 的 `deny`。实现会在审批之后、产生副作用之前再次评估策略。
- `ConnectorRegistry` 负责解析、排序和按服务商的熔断。
- `DailyLifeConfig` 对应部署形状：providers、policy、monitor、privacy、handoff scheme。审批在 v1 中没有配置项。
- `events.ts` 在 `SessionEventMap` 上声明 `daily-life/order-changed`，并声明 `daily-life` 消息来源，让重放和 follow-up 共用一套持久词汇。

## 刻意不包含

- 具体适配器包和服务商专有字段。
- 存储表结构与迁移；它们取决于选定的后端。
- `defineTool` schema 与技能文本；它们在本契约稳定之后编写。
- Web 客户端节点和设置卡片。
- 任何审批旁路：v1 始终询问。

## 检查

```sh
pnpm install
pnpm typecheck
```

检查以 `strict`、`exactOptionalPropertyTypes` 和 `noUncheckedIndexedAccess` 编译声明。它只是类型检查；目前还没有可运行的东西。
