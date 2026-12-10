import type * as Contract from "./Contract.ts"

/**
 * The ABI of version 1 of Namera's `LeanSphincsValidator` contract
 * (`namera.lean-sphincs-validator.v1`): `v1.abi`, exported on its own so a bundler keeps only what
 * is imported.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const abiV1 = [
  {
    "type": "function",
    "name": "isInitialized",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "isModuleType",
    "inputs": [{ "name": "moduleTypeId", "type": "uint256", "internalType": "uint256" }],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "isValidSignatureWithSender",
    "inputs": [{ "name": "sender", "type": "address", "internalType": "address" }, {
      "name": "hash",
      "type": "bytes32",
      "internalType": "bytes32"
    }, { "name": "signature", "type": "bytes", "internalType": "bytes" }],
    "outputs": [{ "name": "", "type": "bytes4", "internalType": "bytes4" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "onInstall",
    "inputs": [{ "name": "data", "type": "bytes", "internalType": "bytes" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "onUninstall",
    "inputs": [{ "name": "data", "type": "bytes", "internalType": "bytes" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "publicKeyOf",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }],
    "outputs": [{ "name": "", "type": "bytes", "internalType": "bytes" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "replaySafeHash",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "hash",
      "type": "bytes32",
      "internalType": "bytes32"
    }],
    "outputs": [{ "name": "", "type": "bytes32", "internalType": "bytes32" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "setPublicKey",
    "inputs": [{ "name": "publicKey", "type": "bytes", "internalType": "bytes" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "validateUserOp",
    "inputs": [{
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
    }, { "name": "userOpHash", "type": "bytes32", "internalType": "bytes32" }],
    "outputs": [{ "name": "", "type": "uint256", "internalType": "uint256" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "verify",
    "inputs": [
      { "name": "P", "type": "bytes32", "internalType": "bytes32" },
      { "name": "root", "type": "bytes32", "internalType": "bytes32" },
      { "name": "m0", "type": "bytes32", "internalType": "bytes32" },
      { "name": "m1", "type": "bytes32", "internalType": "bytes32" },
      { "name": "signature", "type": "bytes", "internalType": "bytes" }
    ],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "event",
    "name": "PublicKeySet",
    "inputs": [{ "name": "account", "type": "address", "indexed": true, "internalType": "address" }, {
      "name": "seed",
      "type": "bytes32",
      "indexed": false,
      "internalType": "bytes32"
    }, { "name": "root", "type": "bytes32", "indexed": false, "internalType": "bytes32" }],
    "anonymous": false
  },
  { "type": "error", "name": "InvalidPublicKey", "inputs": [] },
  {
    "type": "error",
    "name": "NotInitialized",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }]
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
export const errorsV1 = [{ "type": "error", "name": "InvalidPublicKey", "inputs": [] }, {
  "type": "error",
  "name": "NotInitialized",
  "inputs": [{ "name": "account", "type": "address", "internalType": "address" }]
}] as const

/**
 * The CREATE2 address of version 1 of Namera's `LeanSphincsValidator` contract
 * (`namera.lean-sphincs-validator.v1`), the same on every chain: `v1.address`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const addressV1 = "0xD9118e9b442C9bFD912F0a7527db0f9b54A34eEe" as const

/**
 * The record of every chain version 1 of Namera's `LeanSphincsValidator` contract
 * (`namera.lean-sphincs-validator.v1`) is deployed on, keyed by chain id: `v1.deployments`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const deploymentsV1: Contract.Version<typeof abiV1>["deployments"] = {}

/**
 * Version 1 of Namera's `LeanSphincsValidator` contract (`namera.lean-sphincs-validator.v1`): its
 * ABI, CREATE2 address and the record of every chain it is deployed on.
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
  "label": "namera.lean-sphincs-validator.v1",
  "address": addressV1,
  "factory": "0x4e59b44847b379578588920cA78FbF26c0B4956C",
  "salt": "0x13ad5a2abc9b5662886e97139ce340b49632bfc3c5d504d24b0e5b2650f351b3",
  "initcodeHash": "0xa9dba1f88ef6c114eff4392f8f48ee516cfc71ce2235b8332b86a6beafbca263",
  "compiler": { "compiler": "0.8.38+commit.1835d247", "evmVersion": "cancun", "optimizerRuns": 200, "viaIR": true },
  "abi": abiV1,
  "deployments": deploymentsV1
}
