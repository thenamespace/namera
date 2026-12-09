import type * as Contract from "./Contract.ts"

/**
 * The ABI of version 1 of Namera's `ValuePolicy` contract (`namera.value-policy.v1`): `v1.abi`,
 * exported on its own so a bundler keeps only what is imported.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const abiV1 = [
  {
    "type": "function",
    "name": "checkUserOpPolicy",
    "inputs": [{ "name": "id", "type": "bytes32", "internalType": "bytes32" }, {
      "name": "userOp",
      "type": "tuple",
      "internalType": "struct ERC4337.PackedUserOperation",
      "components": [
        { "name": "sender", "type": "address", "internalType": "address" },
        { "name": "nonce", "type": "uint256", "internalType": "uint256" },
        { "name": "initCode", "type": "bytes", "internalType": "bytes" },
        { "name": "callData", "type": "bytes", "internalType": "bytes" },
        { "name": "accountGasLimits", "type": "bytes32", "internalType": "bytes32" },
        { "name": "preVerificationGas", "type": "uint256", "internalType": "uint256" },
        { "name": "gasFees", "type": "bytes32", "internalType": "bytes32" },
        { "name": "paymasterAndData", "type": "bytes", "internalType": "bytes" },
        { "name": "signature", "type": "bytes", "internalType": "bytes" }
      ]
    }],
    "outputs": [{ "name": "", "type": "uint256", "internalType": "uint256" }],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "initializeWithMultiplexer",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "configId",
      "type": "bytes32",
      "internalType": "bytes32"
    }, { "name": "initData", "type": "bytes", "internalType": "bytes" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "supportsInterface",
    "inputs": [{ "name": "interfaceId", "type": "bytes4", "internalType": "bytes4" }],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "pure"
  },
  {
    "type": "function",
    "name": "usage",
    "inputs": [
      { "name": "configId", "type": "bytes32", "internalType": "bytes32" },
      { "name": "multiplexer", "type": "address", "internalType": "address" },
      { "name": "account", "type": "address", "internalType": "address" },
      { "name": "tag", "type": "bytes32", "internalType": "bytes32" },
      { "name": "period", "type": "uint256", "internalType": "uint256" },
      { "name": "time", "type": "uint256", "internalType": "uint256" }
    ],
    "outputs": [{ "name": "", "type": "uint256", "internalType": "uint256" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "usageOfKey",
    "inputs": [
      { "name": "usageKey", "type": "bytes32", "internalType": "bytes32" },
      { "name": "multiplexer", "type": "address", "internalType": "address" },
      { "name": "account", "type": "address", "internalType": "address" },
      { "name": "tag", "type": "bytes32", "internalType": "bytes32" },
      { "name": "period", "type": "uint256", "internalType": "uint256" },
      { "name": "time", "type": "uint256", "internalType": "uint256" }
    ],
    "outputs": [{ "name": "", "type": "uint256", "internalType": "uint256" }],
    "stateMutability": "view"
  },
  {
    "type": "event",
    "name": "PolicySet",
    "inputs": [{ "name": "id", "type": "bytes32", "indexed": false, "internalType": "bytes32" }, {
      "name": "multiplexer",
      "type": "address",
      "indexed": false,
      "internalType": "address"
    }, { "name": "account", "type": "address", "indexed": false, "internalType": "address" }],
    "anonymous": false
  },
  {
    "type": "error",
    "name": "InvalidLimit",
    "inputs": [{ "name": "index", "type": "uint256", "internalType": "uint256" }]
  },
  { "type": "error", "name": "InvalidPackedConfig", "inputs": [] },
  {
    "type": "error",
    "name": "PolicyNotInitialized",
    "inputs": [{ "name": "id", "type": "bytes32", "internalType": "bytes32" }, {
      "name": "multiplexer",
      "type": "address",
      "internalType": "address"
    }, { "name": "account", "type": "address", "internalType": "address" }]
  },
  {
    "type": "error",
    "name": "UnsupportedCallType",
    "inputs": [{ "name": "callType", "type": "bytes1", "internalType": "bytes1" }]
  }
] as const

/**
 * The error fragments of `abiV1`, in ABI order: what decoding a revert needs, without the rest of
 * the ABI.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const errorsV1 = [
  {
    "type": "error",
    "name": "InvalidLimit",
    "inputs": [{ "name": "index", "type": "uint256", "internalType": "uint256" }]
  },
  { "type": "error", "name": "InvalidPackedConfig", "inputs": [] },
  {
    "type": "error",
    "name": "PolicyNotInitialized",
    "inputs": [{ "name": "id", "type": "bytes32", "internalType": "bytes32" }, {
      "name": "multiplexer",
      "type": "address",
      "internalType": "address"
    }, { "name": "account", "type": "address", "internalType": "address" }]
  },
  {
    "type": "error",
    "name": "UnsupportedCallType",
    "inputs": [{ "name": "callType", "type": "bytes1", "internalType": "bytes1" }]
  }
] as const

/**
 * The CREATE2 address of version 1 of Namera's `ValuePolicy` contract (`namera.value-policy.v1`),
 * the same on every chain: `v1.address`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const addressV1 = "0xeb186EFBE61F3258d823C20C0A45CB7Fd0e59a28" as const

/**
 * The record of every chain version 1 of Namera's `ValuePolicy` contract (`namera.value-policy.v1`)
 * is deployed on, keyed by chain id: `v1.deployments`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const deploymentsV1: Contract.Version<typeof abiV1>["deployments"] = {
  8453: {
    "runtimeCodeHash": "0x2d8a024ae2cea2ebcccdfcad3f453047409b2fc19061a7caf2c3399cbec6b84e",
    "transactionHash": "0xbc4c2e774f0a4952c265847b8bcd4515e8e048683a99e85d44c3b0a3183ca653",
    "blockNumber": /* @__PURE__ */ BigInt("65449539"),
    "blockHash": "0xfab885f666c6e53b87b481e689fbac4c46846a64a95a7e2679f9f74d16198425",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "31b2ae8969c80ed353d11c7612ac3417a0ad12b5",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  42431: {
    "runtimeCodeHash": "0x2d8a024ae2cea2ebcccdfcad3f453047409b2fc19061a7caf2c3399cbec6b84e",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  43113: {
    "runtimeCodeHash": "0x2d8a024ae2cea2ebcccdfcad3f453047409b2fc19061a7caf2c3399cbec6b84e",
    "transactionHash": "0x3d9b5b0192b6a4306bf7fc8354a65071a9544ff96d620d092ea9b111c3a82f2e",
    "blockNumber": /* @__PURE__ */ BigInt("62358647"),
    "blockHash": "0x876f0cdafe5cdafa488b60997a6823bcc5acafa473ea239f63144cb3be9d27ab",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  46630: {
    "runtimeCodeHash": "0x2d8a024ae2cea2ebcccdfcad3f453047409b2fc19061a7caf2c3399cbec6b84e",
    "transactionHash": "0xc8aac60bc6ca59fd1efd66000ead4d29987328a048ffcfb33860c9093ba33b36",
    "blockNumber": /* @__PURE__ */ BigInt("163008165"),
    "blockHash": "0xea93054fe798a0fc4440241c918c526f6b80d3aac470c62c7f82f4df6b7a0f3d",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  80002: {
    "runtimeCodeHash": "0x2d8a024ae2cea2ebcccdfcad3f453047409b2fc19061a7caf2c3399cbec6b84e",
    "transactionHash": "0x531ada145ae2bb7e634e103383a0a8b098fb527f650967363d85ce419d1be5b0",
    "blockNumber": /* @__PURE__ */ BigInt("54999787"),
    "blockHash": "0x53ce93a44573cc61db6e55116a587e3111489380e8874e9c4ae4dd27d6f24683",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  84532: {
    "runtimeCodeHash": "0x2d8a024ae2cea2ebcccdfcad3f453047409b2fc19061a7caf2c3399cbec6b84e",
    "transactionHash": "0x78940edb7afd14a04fc4321f0a8c8d9af268b973e6e387f31de4a7c78bff1925",
    "blockNumber": /* @__PURE__ */ BigInt("66790263"),
    "blockHash": "0xbdf7d5224fe7981ac5cc6a405076320406621cc409e964481b4a227fa9f34cb3",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "31b2ae8969c80ed353d11c7612ac3417a0ad12b5",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  421614: {
    "runtimeCodeHash": "0x2d8a024ae2cea2ebcccdfcad3f453047409b2fc19061a7caf2c3399cbec6b84e",
    "transactionHash": "0x7432a1267b0715bb80de95cfa86c23c796fdf4cfd6d7a1a7f83807c080cc0e4b",
    "blockNumber": /* @__PURE__ */ BigInt("334639629"),
    "blockHash": "0x4609ce1a1f9bb81e9ba7d3e80b3eb588e1f961cabd19a83d8252ae23fd109069",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "31b2ae8969c80ed353d11c7612ac3417a0ad12b5",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  5042002: {
    "runtimeCodeHash": "0x2d8a024ae2cea2ebcccdfcad3f453047409b2fc19061a7caf2c3399cbec6b84e",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  11155111: {
    "runtimeCodeHash": "0x2d8a024ae2cea2ebcccdfcad3f453047409b2fc19061a7caf2c3399cbec6b84e",
    "transactionHash": "0x638b37117fdd41fb86f3e6919f07410574a53b407ed0abb53bcbf850aa46727c",
    "blockNumber": /* @__PURE__ */ BigInt("12261526"),
    "blockHash": "0xcd059121a038abfb3f48e88c5870064ce482d3cf40bd737662e93dd80edd5f95",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "31b2ae8969c80ed353d11c7612ac3417a0ad12b5",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  11155420: {
    "runtimeCodeHash": "0x2d8a024ae2cea2ebcccdfcad3f453047409b2fc19061a7caf2c3399cbec6b84e",
    "transactionHash": "0x985ff0bc2634c12953b1a71f5f6ee392b1ae79a84e9ce72268ffd7ca3031209a",
    "blockNumber": /* @__PURE__ */ BigInt("52238860"),
    "blockHash": "0xd9051013666888711f4b5ce65dd0bd9220f29b6da3b91b8d12b4ab2b28998e2f",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "31b2ae8969c80ed353d11c7612ac3417a0ad12b5",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  }
}

/**
 * Version 1 of Namera's `ValuePolicy` contract (`namera.value-policy.v1`): its ABI, CREATE2 address
 * and the record of every chain it is deployed on.
 *
 * **Details**
 *
 * The address commits to the salt `keccak256(label)` and to the initcode built with solc
 * 0.8.38+commit.1835d247 for `cancun` (200 optimizer runs, via-IR), so it is the same on every
 * chain.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const v1: Contract.Version<typeof abiV1> = {
  "label": "namera.value-policy.v1",
  "address": addressV1,
  "factory": "0x4e59b44847b379578588920cA78FbF26c0B4956C",
  "salt": "0x9bad4ebaeb715215ff6a7c2a57fde4acfe56bac9f9e8b6b227eeab6130ca3f40",
  "initcodeHash": "0x07de104cb9975a0e9ad8d37bfa5cb682ee8ab6534b52cf919df2c9c9b1c74583",
  "compiler": { "compiler": "0.8.38+commit.1835d247", "evmVersion": "cancun", "optimizerRuns": 200, "viaIR": true },
  "abi": abiV1,
  "deployments": deploymentsV1
}
