import type * as Contract from "./Contract.ts"

/**
 * The ABI of version 1 of Namera's `WebAuthnValidator` contract (`namera.webauthn-validator.v1`):
 * `v1.abi`, exported on its own so a bundler keeps only what is imported.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const abiV1 = [{
  "type": "function",
  "name": "MAX_PASSKEYS",
  "inputs": [],
  "outputs": [{ "name": "", "type": "uint256", "internalType": "uint256" }],
  "stateMutability": "view"
}, {
  "type": "function",
  "name": "MULTICHAIN_TYPEHASH",
  "inputs": [],
  "outputs": [{ "name": "", "type": "bytes32", "internalType": "bytes32" }],
  "stateMutability": "view"
}, {
  "type": "function",
  "name": "REPLAY_SAFE_HASH_TYPEHASH",
  "inputs": [],
  "outputs": [{ "name": "", "type": "bytes32", "internalType": "bytes32" }],
  "stateMutability": "view"
}, {
  "type": "function",
  "name": "addPasskey",
  "inputs": [{
    "name": "passkey",
    "type": "tuple",
    "internalType": "struct WebAuthnAssertion.Passkey",
    "components": [
      { "name": "x", "type": "bytes32", "internalType": "bytes32" },
      { "name": "y", "type": "bytes32", "internalType": "bytes32" },
      { "name": "requireUserVerification", "type": "bool", "internalType": "bool" },
      { "name": "rpIdHash", "type": "bytes32", "internalType": "bytes32" }
    ]
  }],
  "outputs": [],
  "stateMutability": "nonpayable"
}, {
  "type": "function",
  "name": "credentialId",
  "inputs": [{ "name": "x", "type": "bytes32", "internalType": "bytes32" }, {
    "name": "y",
    "type": "bytes32",
    "internalType": "bytes32"
  }],
  "outputs": [{ "name": "", "type": "bytes32", "internalType": "bytes32" }],
  "stateMutability": "pure"
}, {
  "type": "function",
  "name": "eip712Domain",
  "inputs": [],
  "outputs": [
    { "name": "fields", "type": "bytes1", "internalType": "bytes1" },
    { "name": "name", "type": "string", "internalType": "string" },
    { "name": "version", "type": "string", "internalType": "string" },
    { "name": "chainId", "type": "uint256", "internalType": "uint256" },
    { "name": "verifyingContract", "type": "address", "internalType": "address" },
    { "name": "salt", "type": "bytes32", "internalType": "bytes32" },
    { "name": "extensions", "type": "uint256[]", "internalType": "uint256[]" }
  ],
  "stateMutability": "view"
}, {
  "type": "function",
  "name": "getPasskeys",
  "inputs": [{ "name": "account", "type": "address", "internalType": "address" }],
  "outputs": [{ "name": "threshold", "type": "uint256", "internalType": "uint256" }, {
    "name": "credentialIds",
    "type": "bytes32[]",
    "internalType": "bytes32[]"
  }, {
    "name": "passkeys",
    "type": "tuple[]",
    "internalType": "struct WebAuthnAssertion.Passkey[]",
    "components": [
      { "name": "x", "type": "bytes32", "internalType": "bytes32" },
      { "name": "y", "type": "bytes32", "internalType": "bytes32" },
      { "name": "requireUserVerification", "type": "bool", "internalType": "bool" },
      { "name": "rpIdHash", "type": "bytes32", "internalType": "bytes32" }
    ]
  }],
  "stateMutability": "view"
}, {
  "type": "function",
  "name": "isInitialized",
  "inputs": [{ "name": "account", "type": "address", "internalType": "address" }],
  "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
  "stateMutability": "view"
}, {
  "type": "function",
  "name": "isModuleType",
  "inputs": [{ "name": "moduleTypeId", "type": "uint256", "internalType": "uint256" }],
  "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
  "stateMutability": "pure"
}, {
  "type": "function",
  "name": "isValidSignatureWithSender",
  "inputs": [{ "name": "sender", "type": "address", "internalType": "address" }, {
    "name": "hash",
    "type": "bytes32",
    "internalType": "bytes32"
  }, { "name": "signature", "type": "bytes", "internalType": "bytes" }],
  "outputs": [{ "name": "", "type": "bytes4", "internalType": "bytes4" }],
  "stateMutability": "view"
}, {
  "type": "function",
  "name": "multichainChallenge",
  "inputs": [{ "name": "root", "type": "bytes32", "internalType": "bytes32" }],
  "outputs": [{ "name": "", "type": "bytes32", "internalType": "bytes32" }],
  "stateMutability": "pure"
}, {
  "type": "function",
  "name": "onInstall",
  "inputs": [{ "name": "data", "type": "bytes", "internalType": "bytes" }],
  "outputs": [],
  "stateMutability": "nonpayable"
}, {
  "type": "function",
  "name": "onUninstall",
  "inputs": [{ "name": "", "type": "bytes", "internalType": "bytes" }],
  "outputs": [],
  "stateMutability": "nonpayable"
}, {
  "type": "function",
  "name": "removePasskey",
  "inputs": [{ "name": "id", "type": "bytes32", "internalType": "bytes32" }],
  "outputs": [],
  "stateMutability": "nonpayable"
}, {
  "type": "function",
  "name": "replaySafeHash",
  "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
    "name": "hash",
    "type": "bytes32",
    "internalType": "bytes32"
  }],
  "outputs": [{ "name": "", "type": "bytes32", "internalType": "bytes32" }],
  "stateMutability": "view"
}, {
  "type": "function",
  "name": "setThreshold",
  "inputs": [{ "name": "threshold", "type": "uint256", "internalType": "uint256" }],
  "outputs": [],
  "stateMutability": "nonpayable"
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
}, {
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
}, {
  "type": "event",
  "name": "PasskeyAdded",
  "inputs": [
    { "name": "account", "type": "address", "indexed": true, "internalType": "address" },
    { "name": "credentialId", "type": "bytes32", "indexed": true, "internalType": "bytes32" },
    { "name": "x", "type": "bytes32", "indexed": false, "internalType": "bytes32" },
    { "name": "y", "type": "bytes32", "indexed": false, "internalType": "bytes32" }
  ],
  "anonymous": false
}, {
  "type": "event",
  "name": "PasskeyRemoved",
  "inputs": [{ "name": "account", "type": "address", "indexed": true, "internalType": "address" }, {
    "name": "credentialId",
    "type": "bytes32",
    "indexed": true,
    "internalType": "bytes32"
  }],
  "anonymous": false
}, {
  "type": "event",
  "name": "ThresholdSet",
  "inputs": [{ "name": "account", "type": "address", "indexed": true, "internalType": "address" }, {
    "name": "threshold",
    "type": "uint256",
    "indexed": false,
    "internalType": "uint256"
  }],
  "anonymous": false
}, {
  "type": "error",
  "name": "DuplicatePasskey",
  "inputs": [{ "name": "credentialId", "type": "bytes32", "internalType": "bytes32" }]
}, {
  "type": "error",
  "name": "InvalidPasskey",
  "inputs": [{ "name": "x", "type": "bytes32", "internalType": "bytes32" }, {
    "name": "y",
    "type": "bytes32",
    "internalType": "bytes32"
  }]
}, {
  "type": "error",
  "name": "InvalidThreshold",
  "inputs": [{ "name": "threshold", "type": "uint256", "internalType": "uint256" }, {
    "name": "count",
    "type": "uint256",
    "internalType": "uint256"
  }]
}, {
  "type": "error",
  "name": "NotInitialized",
  "inputs": [{ "name": "account", "type": "address", "internalType": "address" }]
}, {
  "type": "error",
  "name": "PasskeyNotFound",
  "inputs": [{ "name": "credentialId", "type": "bytes32", "internalType": "bytes32" }]
}, {
  "type": "error",
  "name": "TooManyPasskeys",
  "inputs": [{ "name": "max", "type": "uint256", "internalType": "uint256" }]
}] as const

/**
 * The error fragments of `abiV1`, in ABI order: what decoding a revert needs, without the rest of
 * the ABI.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const errorsV1 = [{
  "type": "error",
  "name": "DuplicatePasskey",
  "inputs": [{ "name": "credentialId", "type": "bytes32", "internalType": "bytes32" }]
}, {
  "type": "error",
  "name": "InvalidPasskey",
  "inputs": [{ "name": "x", "type": "bytes32", "internalType": "bytes32" }, {
    "name": "y",
    "type": "bytes32",
    "internalType": "bytes32"
  }]
}, {
  "type": "error",
  "name": "InvalidThreshold",
  "inputs": [{ "name": "threshold", "type": "uint256", "internalType": "uint256" }, {
    "name": "count",
    "type": "uint256",
    "internalType": "uint256"
  }]
}, {
  "type": "error",
  "name": "NotInitialized",
  "inputs": [{ "name": "account", "type": "address", "internalType": "address" }]
}, {
  "type": "error",
  "name": "PasskeyNotFound",
  "inputs": [{ "name": "credentialId", "type": "bytes32", "internalType": "bytes32" }]
}, {
  "type": "error",
  "name": "TooManyPasskeys",
  "inputs": [{ "name": "max", "type": "uint256", "internalType": "uint256" }]
}] as const

/**
 * The CREATE2 address of version 1 of Namera's `WebAuthnValidator` contract
 * (`namera.webauthn-validator.v1`), the same on every chain: `v1.address`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const addressV1 = "0x2E041Cf8D0374D339EBaa86774baEEA36Af241a0" as const

/**
 * The record of every chain version 1 of Namera's `WebAuthnValidator` contract
 * (`namera.webauthn-validator.v1`) is deployed on, keyed by chain id: `v1.deployments`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const deploymentsV1: Contract.Version<typeof abiV1>["deployments"] = {
  1: {
    "runtimeCodeHash": "0xffeb40a2e9efedcadbb06c9e1232148f283d6311d034f87a2dc4abbd028c7609",
    "transactionHash": "0x6cf5753119b24e3822b9a75f592fa6dd5d84839d05e9a213f6bed5e3635db540",
    "blockNumber": /* @__PURE__ */ BigInt("26597592"),
    "blockHash": "0xa7eed22833168d73e0eaf98d21d617b70f56d619fa905319e2985e59d7590e5f",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7fb0d004ed5f30dafcd48abbbf40a29bbe08c93a",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  10: {
    "runtimeCodeHash": "0xb58e507954f818e3d5ea14f709dbe271f0b2794aecad381d6e7ad8425b7e495f",
    "transactionHash": "0x822b4f37aa0b11dccb05f2817b1ff79fdb9be66b0b86dd530361a3028833bc7a",
    "blockNumber": /* @__PURE__ */ BigInt("160613154"),
    "blockHash": "0x79e457674baae8bf53b5eaf53ad27172af28127b7c2ea9604005e85768d38b65",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  137: {
    "runtimeCodeHash": "0x186df88adb8ec9f59d0ec72cded723d0529123454154685ed5ae0e01e94ad51a",
    "transactionHash": "0x582c11b25414b8cb104dd9ff142db66990d1bd47a0a25aef0a7d68b0ff84a2ff",
    "blockNumber": /* @__PURE__ */ BigInt("98746972"),
    "blockHash": "0x74c78c013c78c76cd99a077c5364e4dd5bde732d057815341f4dc87d70d07755",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  4217: {
    "runtimeCodeHash": "0x1d518d711cb196f1b0e820e8cb2cb257f5c759ffd2432e690a1b6c385fa55b1e",
    "transactionHash": "0x0872e23ad5d8dcc30d9417c1da7dbae42110336433159d07c4b7f2daebb958be",
    "blockNumber": /* @__PURE__ */ BigInt("53014231"),
    "blockHash": "0xb814bbd52fac4250f3b96cceab82609041d976600efab115656f604d361bd7b5",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  4663: {
    "runtimeCodeHash": "0x3cfa4aceec4d87b37152215cf4d15a2566c4a331c8a888c5b6072f9dba69843d",
    "transactionHash": "0xec12014176a704136d020428a3775af939f239dd33a398fc22a2a04b7cb3a464",
    "blockNumber": /* @__PURE__ */ BigInt("133948543"),
    "blockHash": "0x7ec8b4c6c485533404b7e388e85f2ad1d423a9f84a2a3ec62e5be37830504d75",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  5042: {
    "runtimeCodeHash": "0xafcde49d9166b6c78897267e4b1b95c8a0cd72edcedff07bdc205f3da7b64d56",
    "transactionHash": "0xecd73917ea3e67a65a786bb9e854de043332463790e4b0e56bd39f6d52352e94",
    "blockNumber": /* @__PURE__ */ BigInt("35469711"),
    "blockHash": "0x12e8adea253b6b236726603df261b5d229f15185000dc338127fb773bc2f0fa8",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  8453: {
    "runtimeCodeHash": "0x7f38e0f43f7dcea268d66c1f0da6196fc6f10cd46d4deab07fffb3229a6cf874",
    "transactionHash": "0xc41cdc6092f3439cf630314cc1b48626ebcc7054aee5bf1ddc0b2a68c2509957",
    "blockNumber": /* @__PURE__ */ BigInt("61800554"),
    "blockHash": "0xe6c388e40301a4db133c8214e8f607f6eb0969ce92f1af062c5eb3d61d3fa019",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "34564781592a433d7fea777752d8c0854b5aed55",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  42161: {
    "runtimeCodeHash": "0x75a751da91fa3f7d98fa75a2f3222f4a640a174662e2d1de9c8e3426cc789b08",
    "transactionHash": "0x4d86dea7a141b6c79e2f73b5025a6e140b4147d019d442b589bd035b14854df4",
    "blockNumber": /* @__PURE__ */ BigInt("531744914"),
    "blockHash": "0x25619f3ee9c74e353e0a156311c4279336121db40ef0ed2ace2648ef37091a13",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  42431: {
    "runtimeCodeHash": "0x8687f8843ccbf5cc5e1218db62e95e02ffbec656cf6e71a54c1ee478e096bcb1",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  43113: {
    "runtimeCodeHash": "0x872b2d11d09fa535af13645aadf9d11d716b4595168a74ac83b0b7d5dcda1450",
    "transactionHash": "0x40d5759b6ae2eb9579acb073516be15306ae3ef154b9497d868d9fb0696feb32",
    "blockNumber": /* @__PURE__ */ BigInt("62358647"),
    "blockHash": "0x876f0cdafe5cdafa488b60997a6823bcc5acafa473ea239f63144cb3be9d27ab",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  43114: {
    "runtimeCodeHash": "0x884c45fdae0159305a169e3b2bf096d8467ea78fa7127a588b611933f9785b39",
    "transactionHash": "0x2ff15a7c216060a0fd8d9503de9dfa4f89079ec1f355857228a3e938b9062113",
    "blockNumber": /* @__PURE__ */ BigInt("102666518"),
    "blockHash": "0x92f4cb6b689dd013cee1e1ddd84960191d33ead94077a283d2ebf60dfa2a0c93",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "3c878a85ec79fcaa7e936f9c07c3204e9848ad66",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  46630: {
    "runtimeCodeHash": "0xb05c246ab1b17a3a2fba0d1080f451a2c7230c8805bade7a2e44c9280eeb88a6",
    "transactionHash": "0xd8b487350adb1ca696fbd9b4ff33342b4da8cc8b345692d8fb01a08d03cdcaae",
    "blockNumber": /* @__PURE__ */ BigInt("163008091"),
    "blockHash": "0xf3714b7a069fce08fa3dc2ddb77b83de40295b0d6920b0a9fb9f8e3e652e2023",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  80002: {
    "runtimeCodeHash": "0xb8d3858c7a4f4c523994387b40dd7626dea1dd6850c5c5267fa575bd1bf711c2",
    "transactionHash": "0x5034bc326d84f142e77a7c8f0affb5a2e75467b52ed9f2e987b34e3c8530d649",
    "blockNumber": /* @__PURE__ */ BigInt("54999787"),
    "blockHash": "0x53ce93a44573cc61db6e55116a587e3111489380e8874e9c4ae4dd27d6f24683",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  84532: {
    "runtimeCodeHash": "0x958c5e20e85c961dff12912f7d2f0cfb514c9bd7966b0f63477dc89832a1f580",
    "source": {
      "commit": "34564781592a433d7fea777752d8c0854b5aed55",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  421614: {
    "runtimeCodeHash": "0xd9bb1d16f2a4e0c8a30b6fa89944cda5a4cbe3506ea8a06d38ab4a669d466de6",
    "transactionHash": "0x7b47875ef8e9a483e66a2642e599ecad200dd5aae95489ecd478c1e2a6c6973a",
    "blockNumber": /* @__PURE__ */ BigInt("332385633"),
    "blockHash": "0x4111dca506f35beecb71adb7451c5381971de900a4f204763bd88b4f016d05fd",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "34564781592a433d7fea777752d8c0854b5aed55",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  5042002: {
    "runtimeCodeHash": "0x597a300edf9ade385518c16aafb4dbe362fbf61843c4118cbf656f79112f8426",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  11155111: {
    "runtimeCodeHash": "0xc9d417234afb7dbcfcb3c7715e889e6a5cfe3b32c2464c14d82821fb87839d3f",
    "transactionHash": "0x21f53e32f3b7f3cb90915d88197de7d97fe6048a2c953bfc5feda996e4928a42",
    "blockNumber": /* @__PURE__ */ BigInt("12204736"),
    "blockHash": "0xd7caf178dd4d80e07a0cc19c2c366b932059983d3456bc317f88a136e2a8c4c8",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "34564781592a433d7fea777752d8c0854b5aed55",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  },
  11155420: {
    "runtimeCodeHash": "0xed58d81c179037e39a3429c0d0e630301023ae45ba091b40e8c3f8cca12b6653",
    "transactionHash": "0x35b1862bf54a29f7c43f67162376aed035ad60bfbd582612f0b7fe049086419b",
    "blockNumber": /* @__PURE__ */ BigInt("51873769"),
    "blockHash": "0xdf4cfcc9422a6c731c8bcfd676ab4fe5bb7a367ad99640020cf913b6e757570b",
    "deployer": "0xA1f0cf3974F1023FbD16322a137dad3A538eB6c6",
    "source": {
      "commit": "34564781592a433d7fea777752d8c0854b5aed55",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 10000,
      "viaIR": true
    }
  }
}

/**
 * Version 1 of Namera's `WebAuthnValidator` contract (`namera.webauthn-validator.v1`): its ABI,
 * CREATE2 address and the record of every chain it is deployed on.
 *
 * **Details**
 *
 * The address commits to the salt `keccak256(label)` and to the initcode built with solc
 * 0.8.38+commit.1835d247 for `cancun` (10000 optimizer runs, via-IR), so it is the same on every
 * chain.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const v1: Contract.Version<typeof abiV1> = {
  "label": "namera.webauthn-validator.v1",
  "address": addressV1,
  "factory": "0x4e59b44847b379578588920cA78FbF26c0B4956C",
  "salt": "0xd3862f8da90336198b92a577df9783ac4b76197d2d8012e294e9305ac2dc45bf",
  "initcodeHash": "0xd8941403e412e1270fd7d52da1cf861834973cd35d7150ffdd0d50ce27a73a9f",
  "compiler": { "compiler": "0.8.38+commit.1835d247", "evmVersion": "cancun", "optimizerRuns": 10000, "viaIR": true },
  "abi": abiV1,
  "deployments": deploymentsV1
}
