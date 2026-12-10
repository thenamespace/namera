import type * as Contract from "./Contract.ts"

/**
 * The ABI of version 1 of Namera's `ArgPolicy` contract (`namera.arg-policy.v1`): `v1.abi`,
 * exported on its own so a bundler keeps only what is imported.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const abiV1 = [
  {
    "type": "function",
    "name": "VALUE",
    "inputs": [],
    "outputs": [{ "name": "", "type": "uint256", "internalType": "uint256" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "checkAction",
    "inputs": [
      { "name": "id", "type": "bytes32", "internalType": "bytes32" },
      { "name": "account", "type": "address", "internalType": "address" },
      { "name": "", "type": "address", "internalType": "address" },
      { "name": "value", "type": "uint256", "internalType": "uint256" },
      { "name": "data", "type": "bytes", "internalType": "bytes" }
    ],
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
    "name": "InvalidRule",
    "inputs": [{ "name": "index", "type": "uint256", "internalType": "uint256" }]
  },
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
  "name": "InvalidRule",
  "inputs": [{ "name": "index", "type": "uint256", "internalType": "uint256" }]
}, {
  "type": "error",
  "name": "PolicyNotInitialized",
  "inputs": [{ "name": "id", "type": "bytes32", "internalType": "bytes32" }, {
    "name": "multiplexer",
    "type": "address",
    "internalType": "address"
  }, { "name": "account", "type": "address", "internalType": "address" }]
}] as const

/**
 * The CREATE2 address of version 1 of Namera's `ArgPolicy` contract (`namera.arg-policy.v1`), the
 * same on every chain: `v1.address`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const addressV1 = "0x5c12812bE8997f12572f6703Ddd9DE99823e6E6c" as const

/**
 * The record of every chain version 1 of Namera's `ArgPolicy` contract (`namera.arg-policy.v1`) is
 * deployed on, keyed by chain id: `v1.deployments`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const deploymentsV1: Contract.Version<typeof abiV1>["deployments"] = {
  1: {
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0xab3b941a4b9cb626eccd16d6a499bd0f19737a80e671031d6f232f7e6b905601",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0x5f58349ebf33ab4341f0bfbec658d5488484b2c55c4a9b6e746e821c09471f7a",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0xca23e31ab482ec288cf573275f1b33b7785b276b063258becba1957dfeaacafd",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0xa860488ec4fc6df264b6b4cbd5755ea7488eba9dfacf092fda1828f9c2f45ede",
    "blockNumber": /* @__PURE__ */ BigInt("53014243"),
    "blockHash": "0x3a0dbff16037b77884f34316406354397b5b3db1aacb7061112dac6a90f8fbe7",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0xba7d98f491a3392d8544dc2da35a2bbfc5a67bfb9f626cb48c2e2984461fc2ea",
    "blockNumber": /* @__PURE__ */ BigInt("133948642"),
    "blockHash": "0xc48e6c3d696ec0a6c0a04ccfaa021222c6db9ae0a108c1437cd4e44690f4792f",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0xcaa420b29fd8fab7ad4b60f400b261354989b8c2a2609b2b82a0e30eeb492408",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0x595d01ab259b1f184056f028d1fbbd1d0e0c7de188bd87eb09ce2fb9c9a4cb10",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0xc2e87e267efe7c445f93fec4d6a03f918618e4b2e412a3b37fe3410631bd3feb",
    "blockNumber": /* @__PURE__ */ BigInt("531744954"),
    "blockHash": "0x91c6676e1c949da3788deb1141c6cd8a42d28d8b72efa545ec61c4f5b28f6b0d",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  43113: {
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0x3ed837ebc7c7efe529691a7ba5e05a1bbc986eb164fc364871817725b1514157",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0x82daaec6d5da38f1feac3055255726e9fdda6da81eb66088f6116ece3dd9478c",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0xcdaba28b47726e9204173d6fc39dcfa98004eeb7d00a35ace202943a9d989e51",
    "blockNumber": /* @__PURE__ */ BigInt("163008131"),
    "blockHash": "0x4beade64ddaa1a68ef3e8e567676e2f49920ac30862232335a057ed03b7d5c92",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0x65c547052bc7083d2d1756495770cfbff9db3492e542083c9169cbf5e15b65fa",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0x8a9774bb14b695307094a20cc46199b6b9c20de9980ebc030eab4766e0ab28ad",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0x42e17a170173458d733ef7feea3a753877fee4863a41410c30e708bdee49db7a",
    "blockNumber": /* @__PURE__ */ BigInt("333803764"),
    "blockHash": "0x878cc0bcccd588b77d112b93822c7442958c1daa1a0cb6740574e3141f3af07d",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  11155111: {
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0x89501d5698f4f80536210e6f258e0d535c466d3d18c8773ae34143e7f221f1c0",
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
    "runtimeCodeHash": "0x0e997e283dba0f6dc2e5705f2c17fb25762e7ddef5b4dc0fa4f9cde88e75bd7c",
    "transactionHash": "0x222235396c7a7db0ecd76ac0828bdc38ec00dad433a66ac51bd9c798a341f82c",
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
 * Version 1 of Namera's `ArgPolicy` contract (`namera.arg-policy.v1`): its ABI, CREATE2 address and
 * the record of every chain it is deployed on.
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
  "label": "namera.arg-policy.v1",
  "address": addressV1,
  "factory": "0x4e59b44847b379578588920cA78FbF26c0B4956C",
  "salt": "0x86cb2fca3452e08063e76eb7505a593ec49ba9782e895c8844f3628349e4fbf4",
  "initcodeHash": "0x2cc5256752e234c6a8a1d35e891afd94b0d11c07d61ca2ae412c1d38ebb4177f",
  "compiler": { "compiler": "0.8.38+commit.1835d247", "evmVersion": "cancun", "optimizerRuns": 200, "viaIR": true },
  "abi": abiV1,
  "deployments": deploymentsV1
}
