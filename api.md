# mempool api

1. 获取某个区块详细信息，默认获取10个

Endpoint
GET https://mempool.space/api/blocks[/:startHeight]
描述
Returns details on the past 10 blocks. If :startHeight is specified, the 10 blocks before (and including) :startHeight are returned.

```
[
  {
    "id": "0000000000000000000384f28cb3b9cf4377a39cfd6c29ae9466951de38c0529",
    "height": 730000,
    "version": 536870912,
    "timestamp": 1648829449,
    "tx_count": 1627,
    "size": 1210916,
    "weight": 3993515,
    "merkle_root": "efa344bcd6c0607f93b709515dd6dc5496178112d680338ebea459e3de7b4fbc",
    "previousblockhash": "00000000000000000008b6f6fb83f8d74512ef1e0af29e642dd20daddd7d318f",
    "mediantime": 1648827418,
    "nonce": 3580664066,
    "bits": 386521239,
    "difficulty": 28587155782195.1
  },
  {
    "id": "00000000000000000008b6f6fb83f8d74512ef1e0af29e642dd20daddd7d318f",
    "height": 729999,
    "version": 793796608,
    "timestamp": 1648828946,
    "tx_count": 2574,
    "size": 1481957,
    "weight": 3993485,
    "merkle_root": "d84f9cc1823bd069c505061b1f6faabd809d67ab5354e9f6234312dc4bdb1ecf",
    "previousblockhash": "000000000000000000071e6c86c2175aa86817cae2a77acd95372b55c1103d89",
    "mediantime": 1648827210,
    "nonce": 3477019455,
    "bits": 386521239,
    "difficulty": 28587155782195.1
  },
  ...
]
```

2. 获取最新区块高度信息
Endpoint
GET https://mempool.space/api/blocks/tip/height
描述
Returns the height of the last block.

```
12345
```