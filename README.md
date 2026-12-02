中文 | [English](README.en.md)

# dsh-helper

**DSH Daily Life** —— 让点外卖、叫车、订车票这些日常琐事，动动嘴就能办完。它是一个 [DSH](https://github.com/deepseek-ai/deepseek-harness) 插件包（bundle），把"聊天"变成"下单"。

模型手边只有一小把被严格审计过的工具；至于报价校验、策略、审批、订单状态的持久化和服务商对接，统统由插件自己扛。

## 一图看懂：一次下单的旅程

![一次下单的旅程](docs/assets/order-journey.zh.svg)

## 它是怎么工作的

两个设计选择，决定了它的全部脾气：

- **先准备，再确认，最后才动手。** `*_prepare` 工具先把你的念头变成一份精确到价格和送达时间的草稿；等你点头，唯一的 `daily_commit` 工具才会重新核对报价、通过 DSH 的审批接口请你确认，然后才去敲服务商的门。换句话说，模型哪怕再"上头"，也变不出一笔意外消费。
- **交接优先，不碰你的钱包。** 面向消费者的下单 API 大多大门紧闭，所以 v1 走*深链交接*（L1）：插件把订单准备得明明白白，然后打开服务商自己的结算页，由你亲自付款。它从不存卡信息，也从不替你偷偷下单。如果哪天拿到了合作方 API，同一套连接器接口可以直接把订单递过去（L2），而面向模型的接口则完全不用改。

## 仓库里有什么

| 包 | 干什么的 |
|---|---|
| `dsh-daily-life` | 可安装的插件包：patch 行、skills、文档、安装清单 |
| `dsh-daily-life-core` | 与服务商无关的领域逻辑（工具、策略、状态机） |
| `dsh-daily-life-connector-kit` | 连接器 SPI、共享类型、假连接器、契约测试套件 |
| `dsh-daily-life-food` / `-ride` / `-travel` | 每个领域一个服务商适配器 |
| `dsh-daily-life-client` | 浏览器客户端插件：设置、审批详情、订单卡片 |

依赖规则只有一条：`core` → `connector-kit` ← 适配器。`core` 从不碰适配器。

![包结构](docs/assets/structure.zh.svg)

## 现在走到哪一步了

仓库目前停在**架构基线**（M0）：边界和决策已经定下，v1 的头文件也已落位。实现从外卖这条纵向切片（M1）开始。

- [架构说明（英文）](docs/architecture.md) —— 权威版本
- [架构说明（中文）](docs/architecture.zh.md)
- [v1 头文件说明（英文）](docs/headers.md)
- [v1 头文件说明（中文）](docs/headers.zh.md)

头文件只声明契约，不含实现：`packages/core` 固定 `DailyLifeService`、领域记录、策略与连接器注册表；`packages/connector-kit` 固定连接器 SPI 和共享值类型。

## 路线图

| 里程碑 | 范围 |
|---|---|
| M0 — 架构 | 本文档、决策日志、仓库骨架 |
| M1 — 外卖纵向切片 | 一次审批，完成外卖订单的准备与交接 |
| M2 — 打车 | 预订或交接行程，并能一路跟踪 |
| M3 — 出行 | 准备并交接火车票 |
| M4 — 辅助下单 | L2 合作方连接器、对账 |
| M5 — 加固 / 测试版 | 国际化、打包、安全评审 |

真正卡脖子的不是代码，而是**服务商接入**。

## 环境要求

- DSH `>=0.2.2-rc.5 <0.3.0`（已在 `0.2.2-rc.5` 上测试）
- pnpm workspace

```sh
pnpm install
pnpm typecheck   # 当前只检查头文件；还没有可运行的插件
```
