import type * as Contract from "./Contract.ts"

/**
 * The ABI of version 1 of Namera's `ECDSASessionValidator` contract
 * (`namera.ecdsa-session-validator.v1`): `v1.abi`, exported on its own so a bundler keeps only what
 * is imported.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const abiV1 = [{
  "type": "function",
  "name": "isModuleType",
  "inputs": [{ "name": "moduleTypeId", "type": "uint256", "internalType": "uint256" }],
  "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
  "stateMutability": "pure"
}, {
  "type": "function",
  "name": "validateSignatureWithData",
  "inputs": [{ "name": "hash", "type": "bytes32", "internalType": "bytes32" }, {
    "name": "signature",
    "type": "bytes",
    "internalType": "bytes"
  }, { "name": "data", "type": "bytes", "internalType": "bytes" }],
  "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
  "stateMutability": "view"
}] as const

/**
 * The error fragments of `abiV1`, in ABI order: what decoding a revert needs, without the rest of
 * the ABI.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const errorsV1 = [] as const

/**
 * The CREATE2 address of version 1 of Namera's `ECDSASessionValidator` contract
 * (`namera.ecdsa-session-validator.v1`), the same on every chain: `v1.address`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const addressV1 = "0xd26719b4D7F8E6D9De598A70AE73e864C114ca72" as const

/**
 * The record of every chain version 1 of Namera's `ECDSASessionValidator` contract
 * (`namera.ecdsa-session-validator.v1`) is deployed on, keyed by chain id: `v1.deployments`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const deploymentsV1: Contract.Version<typeof abiV1>["deployments"] = {
  8453: {
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0xcf8f48e037bc481a65af6029ab5a221ec15d988af6648d86eb529dae91b3f1df",
    "blockNumber": /* @__PURE__ */ BigInt("64082660"),
    "blockHash": "0x26aac83ce33b95fbcd2c619e6671fcebae956cce97e669ee9d249a95f7f934c1",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "80905d7d8b0eb4e2ec7e2c8b58372ec20ab8209e",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  84532: {
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0xf23be82ae416c9a811ff052a32fe7ca54a78262aaef63746d6f85fbbc71367d0",
    "blockNumber": /* @__PURE__ */ BigInt("65425288"),
    "blockHash": "0x23d5cfb99ba28ac6bde5208acea767da8d77bb1ff7e17f1254c5841c52049aff",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "80905d7d8b0eb4e2ec7e2c8b58372ec20ab8209e",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  421614: {
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0x87291a0bceb9088a7f0298acf6691dfb8721d996216c4f96eb0fa78e7896c1ec",
    "blockNumber": /* @__PURE__ */ BigInt("333803757"),
    "blockHash": "0xe7a809eddd2af30c230b191cc2cc46ed9743a46f64b36224c9cdfc05bb3b6f1f",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "80905d7d8b0eb4e2ec7e2c8b58372ec20ab8209e",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  11155111: {
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0x656275fe60f72daf21c23254774299150ca041d08c3c060ccbbf0cff73bc6abe",
    "blockNumber": /* @__PURE__ */ BigInt("12240793"),
    "blockHash": "0xe0628746699cf687397e2ef4617cbb9b2bab0f56898f92c65d8c52270d3fc4b9",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "a1246798694011abb0994f06fd8ff8cfd310aa18",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  11155420: {
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0x5be89db34f6083006b340a26813dc18f1ee3879d79eab10e06279e80bf7dda68",
    "blockNumber": /* @__PURE__ */ BigInt("52102222"),
    "blockHash": "0x7e8b9ec9c1abfe20b291d6f0ddfbaa7d6d0cb86d191590fbfd15e674118447cb",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "80905d7d8b0eb4e2ec7e2c8b58372ec20ab8209e",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  }
}

/**
 * Version 1 of Namera's `ECDSASessionValidator` contract (`namera.ecdsa-session-validator.v1`): its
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
  "label": "namera.ecdsa-session-validator.v1",
  "address": addressV1,
  "factory": "0x4e59b44847b379578588920cA78FbF26c0B4956C",
  "salt": "0x317181fa593b3ec3fd5cba008d6b64516fa33ab19626ca9e69977b90381a8172",
  "initcodeHash": "0xce0bbf3a93f45343a0d75a93cdc33fed4af7513ff7b6dc7655b9590574308109",
  "compiler": { "compiler": "0.8.38+commit.1835d247", "evmVersion": "cancun", "optimizerRuns": 200, "viaIR": true },
  "abi": abiV1,
  "deployments": deploymentsV1
}
