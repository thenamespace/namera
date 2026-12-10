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
export const addressV1 = "0x17C459486F8cd57de41F23DE47C1fBBa8799B664" as const

/**
 * The record of every chain version 1 of Namera's `SpendPolicy` contract (`namera.spend-policy.v1`)
 * is deployed on, keyed by chain id: `v1.deployments`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const deploymentsV1: Contract.Version<typeof abiV1>["deployments"] = {
  1: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x9fc33e0c684c333b03faecc9f3cb7733b62c1b4c381f70963fe6d421cb156c56",
    "blockNumber": /* @__PURE__ */ BigInt("26597592"),
    "blockHash": "0xa7eed22833168d73e0eaf98d21d617b70f56d619fa905319e2985e59d7590e5f",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7fb0d004ed5f30dafcd48abbbf40a29bbe08c93a",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  10: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x30b89d3af73c4abd16b4140ba922c253c987fbd34d30cc823d5aa7eb78a08540",
    "blockNumber": /* @__PURE__ */ BigInt("160613154"),
    "blockHash": "0x79e457674baae8bf53b5eaf53ad27172af28127b7c2ea9604005e85768d38b65",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  137: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x8abc3ee5202db81b713b30e82397226dc7a55c14640b7105f5b7a45c254a722d",
    "blockNumber": /* @__PURE__ */ BigInt("98746972"),
    "blockHash": "0x74c78c013c78c76cd99a077c5364e4dd5bde732d057815341f4dc87d70d07755",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  4217: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0xdbf784b342e8e0e61c26f67c629ffa1f7444aac2db6e76918451b631581eea59",
    "blockNumber": /* @__PURE__ */ BigInt("53014250"),
    "blockHash": "0xb844c972efa81f3ea53311668f92d17b2b6846f5aedb1acf4cf6cdedc842b37b",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  4663: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x45358b3a3237faae549810d9723c1da923ae579b0427a0531f47193944ea326b",
    "blockNumber": /* @__PURE__ */ BigInt("133948673"),
    "blockHash": "0x611bfbced4860e683149a2680f463cfb08e8efee9a0f87ae4fe58b46b121537d",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  5042: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x478f37138bf626d0272a09ff60f46c838bf47dad8f1e4a68ace4b927adc83cd3",
    "blockNumber": /* @__PURE__ */ BigInt("35469711"),
    "blockHash": "0x12e8adea253b6b236726603df261b5d229f15185000dc338127fb773bc2f0fa8",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  8453: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x57a28edfabf4204015e257e3011a29cc78b7fea0e73c8d43709fde6de739a9af",
    "blockNumber": /* @__PURE__ */ BigInt("68162565"),
    "blockHash": "0x709dd3079b21951f9e98e8caaf4d75aa85e9a1bc24f65df87aef2fb692ea5377",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  42161: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x0b8fbb539261310debd9b1ac603411dccb0548227231930fd6b8328190add290",
    "blockNumber": /* @__PURE__ */ BigInt("531744967"),
    "blockHash": "0xf3592d6d19c335aac1712b9f29c6772c6aab9c52fd4bfe0382f649d791b0e9e0",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  42431: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x4da8483c4ec0a393b5c5b7adb677db9cfae1b9fcf269a7f9696e04d1d10a6db7",
    "blockNumber": /* @__PURE__ */ BigInt("48148988"),
    "blockHash": "0x84df697a4dd8f85ddd4804dc5a0c42643b49005106e9f0466ccb9819bdb1f39f",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  43113: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0xf3c38afc2f81b384c15fd2b4ccc3b4f6791b154293b9c11b5d46cb33ad420f15",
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
  43114: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x8128b256b9623e8362f7414710df64c301b641a45509f225fc0715ffb4b8fae8",
    "blockNumber": /* @__PURE__ */ BigInt("102666518"),
    "blockHash": "0x92f4cb6b689dd013cee1e1ddd84960191d33ead94077a283d2ebf60dfa2a0c93",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  46630: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0xb942f4a76cc7a503f04f3f6047f6b5574ced7dc69cd1f4da636621249f0864ad",
    "blockNumber": /* @__PURE__ */ BigInt("163008145"),
    "blockHash": "0x13556f460fb2934d42342224aad2a49876b38709fc3c51324ac686f360455289",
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
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x27c9ad942b25684e8a7efc34f78f84c4f80dd091e30d5e173aee87c0fb7f4935",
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
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x0b88f3691175c503c76fd4f0d5c61a336d9e44035a1fc67518d4d24ab2439400",
    "blockNumber": /* @__PURE__ */ BigInt("69503340"),
    "blockHash": "0x7884c99faa1d948bf4d16ed3547c3e4ce61353357b92fd46b7290368e4c58d57",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  421614: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0xe34ba8579c41d32d901ab9cae2b94edad02838ec64bab6e02b87038081857617",
    "blockNumber": /* @__PURE__ */ BigInt("336316148"),
    "blockHash": "0xd4574b6668ebe9ed42d3563bd3885f6f321951992ce4d4d95fdea3c67456cc46",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  5042002: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x6377258e4d39d068cc7da4313b1613f7a6f3948e4fd9550d4b37d88a87a4466d",
    "blockNumber": /* @__PURE__ */ BigInt("76430387"),
    "blockHash": "0x3632c95ad339e6726d8d8b02b7fd53aeec558aab577bfd614162dec45466548c",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  11155111: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0xe8b5d4ec760731b01cd9bca9ca8f3452ad00ec834ea07b227e69cd69d29e7133",
    "blockNumber": /* @__PURE__ */ BigInt("12302446"),
    "blockHash": "0xef8d0256c4c6a54495ad6651fc44427f7ba7fc116ca35013243d5410c7c3b01c",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  11155420: {
    "runtimeCodeHash": "0x54fa2fa8a7906dfd1b487315ee3d2751744b8355772af0e65a148a6c931c0caa",
    "transactionHash": "0x09e31f721fde7a964035e24e904a0b65e3d4a887ab1c0bad93c3d13a228b352b",
    "blockNumber": /* @__PURE__ */ BigInt("52510019"),
    "blockHash": "0xe1e2a6837ada32c395120b0e128075a33e5d9b65fa47a1b6118f3fc5a15f418d",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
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
  "initcodeHash": "0xfa62cc01a519718f81beeadf74d7d23b625479d8eaa24838fc1d3e9b94c948ae",
  "compiler": { "compiler": "0.8.38+commit.1835d247", "evmVersion": "cancun", "optimizerRuns": 200, "viaIR": true },
  "abi": abiV1,
  "deployments": deploymentsV1
}
