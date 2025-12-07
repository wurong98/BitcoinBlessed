# **BTC Blessed Protocol**

## 1. 概述（Overview）

BTC Blessed Protocol 是一个基于比特币主网区块数据的 **去中心化随机数提取协议**。
该协议通过 **连续区块的 Merkle Root** 组合并哈希，构造出一个区块级不可预测、不可操控、公开可验证的随机事件序列，并据此生成“幸运数字”（Lucky Number）周期。

协议的核心目标：

* **利用 BTC L1 最强安全性提供 RNG（随机性）来源**
* **无需预言机、无需外部种子，不依赖中心化服务**
* **任何人可独立验证整个过程**
* **为游戏、抽奖、On-chain 应用提供可信 randomness**

---

## 2. 系统参数（Parameters）

| 参数                   | 值      | 描述                             |
| -------------------- | ------ | ------------------------------ |
| Lucky Interval       | 210 区块 | 每 210 个区块计算一次幸运数字（约 1.45 天）    |
| Merkle Batch         | 6 区块   | 每 6 个连续区块合成一个 LuckyNumber          |
| Target Lucky Numbers | 6 + 1      | 当累计产生 8 个 lucky number，即完成一轮选取 |
| Lucky Value Range    | 0 ~ 15 | 由 SHA256 结果末位十六进制字符决定          |

---

## 3. 数据来源（Data Sources）

协议仅依赖于比特币区块头（Block Header）中的 **Merkle Root** 数据。

Merkle Root 特性：

* 矿工无法提前预测
* 任意修改交易 Merkle 树将需要重新挖矿
* 由全网共同决定，不可篡改

因此，非常适合作为随机数种子来源。

---

## 4. 核心算法（Core Algorithm）

### 4.1 Batch 计算机制

当比特币产生区块高度 **h** 时，取其对应的 Merkle Root：

```
MR[h]
```

每当区块高度满足：

```
h % 210 == 0
```

收集连续 6 个区块的 Merkle Root：

```
Concat1 = MR[h + 0]  || MR[h + 1]  || MR[h + 2]  || MR[h + 3]  || MR[h + 4]  || MR[h + 5]
Concat2 = MR[h + 6]  || MR[h + 7]  || MR[h + 8]  || MR[h + 9]  || MR[h +10]  || MR[h +11]
Concat3 = MR[h +12]  || MR[h +13]  || MR[h +14]  || MR[h +15]  || MR[h +16]  || MR[h +17]
Concat4 = MR[h +18]  || MR[h +19]  || MR[h +20]  || MR[h +21]  || MR[h +22]  || MR[h +23]
Concat5 = MR[h +24]  || MR[h +25]  || MR[h +26]  || MR[h +27]  || MR[h +28]  || MR[h +29]
Concat6 = MR[h +30]  || MR[h +31]  || MR[h +32]  || MR[h +33]  || MR[h +34]  || MR[h +35]

Concat7 = MR[h +36]  || MR[h +37]  || MR[h +38]  || MR[h +39]  || MR[h +40]  || MR[h +41]

```


然后进行单次 SHA256：
取 Hash 最后一位（十六进制）作为 LuckyNumber，取值 ∈ [0, 15]

```
Hash = SHA256(Concat*)
LuckySequence = Hex(Hash[-1])
```

---

### 4.2 Lucky Number 生成周期（每 210 区块）

当区块高度满足：

```
h % 210 == 0
```

即触发一次 Lucky Number 事件。

---

### 4.3 终止条件

当 LuckySequence 长度达到 **8**：

```
if len(LuckySequence) == 8:
    RoundCompleted = True
```

这一轮幸运数字 **正式选出 8 个值**，可用于最终开奖、验证、随机分配等用途。（最后一个LuckySequence，丢弃为了防止回放，预留6个区块，大约一小时锁定幸运数字序列）

## 5. 完整流程（Flow）

### Step 1 — 持续监听 BTC 区块

每新增区块：
提取 Merkle Root → 写入缓存。

### Step 2 — 检查是否达成 6 区块 batch

若 `height % 6 == 0`
→ 计算 batch lucky value。

### Step 3 — 检查是否达成 210 区块周期

若 `height % 210 == 0`
→ 从最近 batch 中读取 lucky value
→ append 到 LuckySequence。

### Step 4 — 达成 8 次 lucky

当 LuckySequence 达成 8 个值，启动 finish event：

```
Emit Event: LuckyRoundCompleted(sequence)
```

---

## 6. 安全性分析（Security）

### 6.1 抗操控性（Anti-Manipulation）

矿工若想操控某个 lucky number，需要满足：

1. 控制连续 6 个区块
2. 能在 6 个区块中自由构造任意 Merkle Root
3. 知道下一轮出现在哪个 batch
4. 成本高于实际收益

在 BTC 主网：

* 控制连续 6 区块概率极低
* 更不可能精准控制到 210 周期点附近 batch

因此几乎不可能操控。

---

### 6.2 可验证性（Verifiability）

任意节点可独立校验：

* 区块是否真实来自 BTC 主网
* Merkle Root 是否一致
* SHA256 计算是否一致
* LuckySequence 是否按规则生成

完全 Deterministic。

---

### 6.3 无中心化组件

协议特点：

* 不依赖 Chainlink、随机预言机、VRF
* 不依赖任何 API 或外部数据源
* 不存在单点故障
* 即使比特币分叉也可以继续按照 longest-chain 规则运行
