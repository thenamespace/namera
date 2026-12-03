import type * as Contract from "./Contract.ts"

/**
 * The ABI of version 1 of Namera's `SpendPolicy` contract (`namera.spend-policy.v1`): `v1.abi`,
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
 * The CREATE2 address of version 1 of Namera's `SpendPolicy` contract (`namera.spend-policy.v1`),
 * the same on every chain: `v1.address`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const addressV1 = "0x22f3bdaB649723bA20Ed5ecfFC758A64644Fa567" as const

/**
 * The record of every chain version 1 of Namera's `SpendPolicy` contract (`namera.spend-policy.v1`)
 * is deployed on, keyed by chain id: `v1.deployments`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const deploymentsV1: Contract.Version<typeof abiV1>["deployments"] = {
  8453: {
    "runtimeCodeHash": "0xd8352491cdb32dbb975c6e9baac1dd435afc087a4cd316787371b0c5fe48f500",
    "transactionHash": "0x17de82d54ad19e0f7decebe26ca401c2914a705371d367353a282d8f45937651",
    "blockNumber": /* @__PURE__ */ BigInt("65449538"),
    "blockHash": "0x228d9f10582dfb2e2dac2949e76e9ca15d8a2a50984443bb643e2bc639bfb480",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "31b2ae8969c80ed353d11c7612ac3417a0ad12b5",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  84532: {
    "runtimeCodeHash": "0xd8352491cdb32dbb975c6e9baac1dd435afc087a4cd316787371b0c5fe48f500",
    "transactionHash": "0x442c77f274bea447be38d1af1e3a0f1d2ba88988f522b6e7f68b9e04bd8c8e34",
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
    "runtimeCodeHash": "0xd8352491cdb32dbb975c6e9baac1dd435afc087a4cd316787371b0c5fe48f500",
    "transactionHash": "0xf60b1ab464c65f9d4fef530b0f0b8deab9cc120520af020fb698a81eb852ca36",
    "blockNumber": /* @__PURE__ */ BigInt("334639626"),
    "blockHash": "0xcba447150c53faf845585c3a826362ed77670dd11a84e3a937def542c254b664",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "31b2ae8969c80ed353d11c7612ac3417a0ad12b5",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  11155111: {
    "runtimeCodeHash": "0xd8352491cdb32dbb975c6e9baac1dd435afc087a4cd316787371b0c5fe48f500",
    "transactionHash": "0x499bcfc8e42c1d82d654db5a6274dace1fef24a340360ae4353ece200517f710",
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
    "runtimeCodeHash": "0xd8352491cdb32dbb975c6e9baac1dd435afc087a4cd316787371b0c5fe48f500",
    "transactionHash": "0x1bc8aaea4bf941a32709b99e98cdfc2efea0697557a30767a1a8c81a45c8e393",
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
 * Version 1 of Namera's `SpendPolicy` contract (`namera.spend-policy.v1`): its ABI, CREATE2 address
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
  "label": "namera.spend-policy.v1",
  "address": addressV1,
  "factory": "0x4e59b44847b379578588920cA78FbF26c0B4956C",
  "salt": "0x28b0cb2517c65f50fd17c1326d07d9b52a972500e7da985e66b6b75fed311154",
  "initcodeHash": "0x28dfae941db937203075e3eb4a11d8a2beb63b516a1233e6e0e1d5330b4ca2e0",
  "compiler": { "compiler": "0.8.38+commit.1835d247", "evmVersion": "cancun", "optimizerRuns": 200, "viaIR": true },
  "abi": abiV1,
  "deployments": deploymentsV1
}
