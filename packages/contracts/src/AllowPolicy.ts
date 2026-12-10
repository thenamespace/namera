import type * as Contract from "./Contract.ts"

/**
 * The ABI of version 1 of Namera's `AllowPolicy` contract (`namera.allow-policy.v1`): `v1.abi`,
 * exported on its own so a bundler keeps only what is imported.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const abiV1 = [
  {
    "type": "function",
    "name": "checkAction",
    "inputs": [
      { "name": "id", "type": "bytes32", "internalType": "bytes32" },
      { "name": "account", "type": "address", "internalType": "address" },
      { "name": "", "type": "address", "internalType": "address" },
      { "name": "", "type": "uint256", "internalType": "uint256" },
      { "name": "", "type": "bytes", "internalType": "bytes" }
    ],
    "outputs": [{ "name": "", "type": "uint256", "internalType": "uint256" }],
    "stateMutability": "view"
  },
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
    "stateMutability": "view"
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
  { "type": "error", "name": "InvalidPackedConfig", "inputs": [] },
  {
    "type": "error",
    "name": "PolicyNotInitialized",
    "inputs": [{ "name": "id", "type": "bytes32", "internalType": "bytes32" }, {
      "name": "multiplexer",
      "type": "address",
      "internalType": "address"
    }, { "name": "account", "type": "address", "internalType": "address" }]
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
export const errorsV1 = [{ "type": "error", "name": "InvalidPackedConfig", "inputs": [] }, {
  "type": "error",
  "name": "PolicyNotInitialized",
  "inputs": [{ "name": "id", "type": "bytes32", "internalType": "bytes32" }, {
    "name": "multiplexer",
    "type": "address",
    "internalType": "address"
  }, { "name": "account", "type": "address", "internalType": "address" }]
}] as const

/**
 * The CREATE2 address of version 1 of Namera's `AllowPolicy` contract (`namera.allow-policy.v1`),
 * the same on every chain: `v1.address`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const addressV1 = "0xd2d2fb17d1893f632cBE0a41c2478029F7Cb1a5c" as const

/**
 * The record of every chain version 1 of Namera's `AllowPolicy` contract (`namera.allow-policy.v1`)
 * is deployed on, keyed by chain id: `v1.deployments`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const deploymentsV1: Contract.Version<typeof abiV1>["deployments"] = {
  1: {
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x31653fa83d7de9aeb97449c895eb300db344e5f4e9bf9c55d1feef75ec0a04a8",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x7f3a1596620b274045d484a06b2ddd2d5046cb89b7428b73b6fc5a2aae66c82b",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x2e6adf3c8a69b9022fcbd07c80ae6af2cd214144643aecf6ab0a18301f81a37d",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0xdf2bf9a53c0da744805f16b41c2f66572075a89e6f26b0cd73e927726dfbe2f7",
    "blockNumber": /* @__PURE__ */ BigInt("53014240"),
    "blockHash": "0xc2261735dfef620895fc6f3f5baaf6fb71d2ebdad6cfe0fbd2165158f6423e58",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x7ab86bf031cee1f90203e1bffcd58f4508aa23f7b38f94ad39aa5b748413618b",
    "blockNumber": /* @__PURE__ */ BigInt("133948603"),
    "blockHash": "0x9ea7a6f9b0d2ba52c572b55579612a6b3dce412e6be4fbb0e6f56538dd2b48aa",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x8f91e10592a0dbf92d8de198713a73ac268e48ecb408355657b0e33623485f84",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x6eb7a2834a3461f0f7d16cddfdc12255e89ffa91d0a4a9d059fb124dc5e7026a",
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
  42161: {
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x59d2bd94b9447aa979a59d4a2471415b9daae98816242b7b0034275e4bbe969f",
    "blockNumber": /* @__PURE__ */ BigInt("531744941"),
    "blockHash": "0x97590a7792721ea419518b2e1dbe6b650ebd92d87446b81e9f5a80db8b7bc1e3",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  43113: {
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x3a2167368f0268f272e604391906cf25961a9dc5991d9d0689f190b317d2c269",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x49126e15805871c5b7bb1fbde3666c754b2138fd214ed01b58d7a76f58df420f",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x5a8bf0de40802b12dd10ac9cc04ca239c81b16ddd452a102bf3e34e08a3cd6d1",
    "blockNumber": /* @__PURE__ */ BigInt("163008115"),
    "blockHash": "0x5e5fff98c0c9e61e4fb777c0d4e27901c0ccbb5ec05c6359e18a3f1a5e0a8f63",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0xc660445d591f42d29a20932ab0f311a5e0345c5ff914dc6508a3d43955f2fb4f",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x06145c42bb9a6ab5f4a15243638f8192c61c9b3f5006b90866085ba637e4b474",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x5c8c051127be9cb690f7971cf7e3646d2766e44abc91c3e9c32ca00cfbf88e83",
    "blockNumber": /* @__PURE__ */ BigInt("333803761"),
    "blockHash": "0xca938d76d05d315f195dc2de6053dd30f7d4f1992da291b5e8c1daf51e47b6d0",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "80905d7d8b0eb4e2ec7e2c8b58372ec20ab8209e",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  5042002: {
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  11155111: {
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x05c13553ea84befd9556863f0402102b3a5dba5b380331c1817b38e5d21045d8",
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
    "runtimeCodeHash": "0x3970ffcc2e775219e505ac36f9a314544a92ad72c5e2509f15aeaa3f1a7c899a",
    "transactionHash": "0x65dfd18db10b094f7c1fce7d5cd553827fc04a88cd4925a29eb2d3f63b29af9b",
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
 * Version 1 of Namera's `AllowPolicy` contract (`namera.allow-policy.v1`): its ABI, CREATE2 address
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
  "label": "namera.allow-policy.v1",
  "address": addressV1,
  "factory": "0x4e59b44847b379578588920cA78FbF26c0B4956C",
  "salt": "0xded22ee30042e008d828d95d2b702a5269dae61fb517f237917f9d16256da5b6",
  "initcodeHash": "0xbbc6979ab0138836e79f32cbcffa8f72f5a4a48d89c28b0eddef949bf66fad40",
  "compiler": { "compiler": "0.8.38+commit.1835d247", "evmVersion": "cancun", "optimizerRuns": 200, "viaIR": true },
  "abi": abiV1,
  "deployments": deploymentsV1
}
