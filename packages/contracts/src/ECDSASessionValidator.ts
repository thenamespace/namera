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
  1: {
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0x01c5f36ca8932ca6e1c9a39f96e3f155c3222afcaf348c5f0f07d13344482a6e",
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
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0x411c63246297da4083d3059bf1fe83f7f2faad636b8a415849f298dbe5e4363b",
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
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0xff0196653b73909071554b5ef573abe851b8d24892479ede7b4be1b0b064ef71",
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
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0x2f8327a6017b0aa5e71779022450499541dc9a62acc3b2ad35410eaab810311f",
    "blockNumber": /* @__PURE__ */ BigInt("53014225"),
    "blockHash": "0x340e09120761f97808352250faaf7c122391c5c3c43573f4ab93ea198bf4bafc",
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
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0x40d8120fb17950ed7d2acde6be7ac58e8e64f7f17ef6f4338f9e2ee2d7fa7fcb",
    "blockNumber": /* @__PURE__ */ BigInt("133948526"),
    "blockHash": "0x2c39945e045d14e3aff99757464af0f17096485b8a45059029e4979c32453d8c",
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
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0x4d5a303e9acc21b3760e3cd9673357b4b65aefb623e3cdd07eb3d26c36428a1e",
    "blockNumber": /* @__PURE__ */ BigInt("35469710"),
    "blockHash": "0x0a390ac2221fd2caf7d27680378c90be51098639ccd33699e82a9cd8feab25f9",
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
  42161: {
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0x1363e107b51b17a24c73bd783b856ff3c6e229640291378ec725896a7c2376c9",
    "blockNumber": /* @__PURE__ */ BigInt("531744901"),
    "blockHash": "0xd3f80d866ceb7ba0be340dc511ef293ac92504cc8771abb5b2881ac92f1b8226",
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
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  43113: {
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0x118a1b2a949118de09bb22e86d0e622420604e9cd2b0324bfacba10d7e00d1dd",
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
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0xe91fd4e05811f3b5882bc195712060db163698c6bda929c21d167f29f09cc1e3",
    "blockNumber": /* @__PURE__ */ BigInt("102666517"),
    "blockHash": "0xa2200b2d449afcff696631f2461ad2647ddd6692f57973ed83e505e0b24dcfca",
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
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0xd38e0db221f12a52057f94c233a552b0641bdcc18d894506121f876e6c1748f2",
    "blockNumber": /* @__PURE__ */ BigInt("163008085"),
    "blockHash": "0x61ee7882f70fb72a28546eb119cccc238f9c174a34cf21b2ce8f56bad8dfaeff",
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
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "transactionHash": "0xc3df6a5767a8c311fb41574e849d100d8c81a7800c96a83e5099c3fbb5717458",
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
  5042002: {
    "runtimeCodeHash": "0xc9efa9b1dc4df898e81abcdec5837173a3ff56648ae52e2d0ad887384cc75298",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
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
