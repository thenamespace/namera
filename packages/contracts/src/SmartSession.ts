import type * as Contract from "./Contract.ts"

/**
 * The ABI of version 1 of Namera's `SmartSession` contract (`namera.smart-session.v1`): `v1.abi`,
 * exported on its own so a bundler keeps only what is imported.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const abiV1 = [
  {
    "type": "function",
    "name": "areActionsEnabled",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }, {
      "name": "actions",
      "type": "tuple[]",
      "internalType": "struct ActionData[]",
      "components": [{ "name": "actionTargetSelector", "type": "bytes4", "internalType": "bytes4" }, {
        "name": "actionTarget",
        "type": "address",
        "internalType": "address"
      }, {
        "name": "actionPolicies",
        "type": "tuple[]",
        "internalType": "struct PolicyData[]",
        "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
          "name": "initData",
          "type": "bytes",
          "internalType": "bytes"
        }]
      }]
    }],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "areERC1271PoliciesEnabled",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }, {
      "name": "erc1271Policies",
      "type": "tuple[]",
      "internalType": "struct PolicyData[]",
      "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
        "name": "initData",
        "type": "bytes",
        "internalType": "bytes"
      }]
    }],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "areUserOpPoliciesEnabled",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }, {
      "name": "userOpPolicies",
      "type": "tuple[]",
      "internalType": "struct PolicyData[]",
      "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
        "name": "initData",
        "type": "bytes",
        "internalType": "bytes"
      }]
    }],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "disableActionId",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "actionId",
      "type": "bytes32",
      "internalType": "ActionId"
    }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "disableActionPolicies",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "actionId",
      "type": "bytes32",
      "internalType": "ActionId"
    }, { "name": "policies", "type": "address[]", "internalType": "address[]" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "disableERC1271Policies",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "policies",
      "type": "address[]",
      "internalType": "address[]"
    }, {
      "name": "contexts",
      "type": "tuple[]",
      "internalType": "struct ERC7739Context[]",
      "components": [{ "name": "appDomainSeparator", "type": "bytes32", "internalType": "bytes32" }, {
        "name": "contentNames",
        "type": "string[]",
        "internalType": "string[]"
      }]
    }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "disableUserOpPolicies",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "policies",
      "type": "address[]",
      "internalType": "address[]"
    }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "enableActionPolicies",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "actionPolicies",
      "type": "tuple[]",
      "internalType": "struct ActionData[]",
      "components": [{ "name": "actionTargetSelector", "type": "bytes4", "internalType": "bytes4" }, {
        "name": "actionTarget",
        "type": "address",
        "internalType": "address"
      }, {
        "name": "actionPolicies",
        "type": "tuple[]",
        "internalType": "struct PolicyData[]",
        "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
          "name": "initData",
          "type": "bytes",
          "internalType": "bytes"
        }]
      }]
    }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "enableERC1271Policies",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "erc1271Policies",
      "type": "tuple",
      "internalType": "struct ERC7739Data",
      "components": [{
        "name": "allowedERC7739Content",
        "type": "tuple[]",
        "internalType": "struct ERC7739Context[]",
        "components": [{ "name": "appDomainSeparator", "type": "bytes32", "internalType": "bytes32" }, {
          "name": "contentNames",
          "type": "string[]",
          "internalType": "string[]"
        }]
      }, {
        "name": "erc1271Policies",
        "type": "tuple[]",
        "internalType": "struct PolicyData[]",
        "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
          "name": "initData",
          "type": "bytes",
          "internalType": "bytes"
        }]
      }]
    }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "enableSessions",
    "inputs": [{
      "name": "sessions",
      "type": "tuple[]",
      "internalType": "struct Session[]",
      "components": [
        { "name": "sessionValidator", "type": "address", "internalType": "contract ISessionValidator" },
        { "name": "sessionValidatorInitData", "type": "bytes", "internalType": "bytes" },
        { "name": "salt", "type": "bytes32", "internalType": "bytes32" },
        {
          "name": "userOpPolicies",
          "type": "tuple[]",
          "internalType": "struct PolicyData[]",
          "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
            "name": "initData",
            "type": "bytes",
            "internalType": "bytes"
          }]
        },
        {
          "name": "erc7739Policies",
          "type": "tuple",
          "internalType": "struct ERC7739Data",
          "components": [{
            "name": "allowedERC7739Content",
            "type": "tuple[]",
            "internalType": "struct ERC7739Context[]",
            "components": [{ "name": "appDomainSeparator", "type": "bytes32", "internalType": "bytes32" }, {
              "name": "contentNames",
              "type": "string[]",
              "internalType": "string[]"
            }]
          }, {
            "name": "erc1271Policies",
            "type": "tuple[]",
            "internalType": "struct PolicyData[]",
            "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
              "name": "initData",
              "type": "bytes",
              "internalType": "bytes"
            }]
          }]
        },
        {
          "name": "actions",
          "type": "tuple[]",
          "internalType": "struct ActionData[]",
          "components": [{ "name": "actionTargetSelector", "type": "bytes4", "internalType": "bytes4" }, {
            "name": "actionTarget",
            "type": "address",
            "internalType": "address"
          }, {
            "name": "actionPolicies",
            "type": "tuple[]",
            "internalType": "struct PolicyData[]",
            "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
              "name": "initData",
              "type": "bytes",
              "internalType": "bytes"
            }]
          }]
        },
        { "name": "permitERC4337Paymaster", "type": "bool", "internalType": "bool" },
        { "name": "validAfter", "type": "uint48", "internalType": "uint48" },
        { "name": "validUntil", "type": "uint48", "internalType": "uint48" }
      ]
    }],
    "outputs": [{ "name": "permissionIds", "type": "bytes32[]", "internalType": "PermissionId[]" }],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "enableUserOpPolicies",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "userOpPolicies",
      "type": "tuple[]",
      "internalType": "struct PolicyData[]",
      "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
        "name": "initData",
        "type": "bytes",
        "internalType": "bytes"
      }]
    }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "getActionPolicies",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }, { "name": "actionId", "type": "bytes32", "internalType": "ActionId" }],
    "outputs": [{ "name": "", "type": "address[]", "internalType": "address[]" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getERC1271Policies",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }],
    "outputs": [{ "name": "", "type": "address[]", "internalType": "address[]" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getEnabledActions",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }],
    "outputs": [{ "name": "", "type": "bytes32[]", "internalType": "bytes32[]" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getEnabledERC7739Content",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }],
    "outputs": [{
      "name": "contents",
      "type": "tuple[]",
      "internalType": "struct ERC7739ContextHashes[]",
      "components": [{ "name": "appDomainSeparator", "type": "bytes32", "internalType": "bytes32" }, {
        "name": "contentNameHashes",
        "type": "bytes32[]",
        "internalType": "bytes32[]"
      }]
    }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getNonce",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "account",
      "type": "address",
      "internalType": "address"
    }],
    "outputs": [{ "name": "", "type": "uint256", "internalType": "uint256" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getPermissionIDs",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }],
    "outputs": [{ "name": "permissionIds", "type": "bytes32[]", "internalType": "PermissionId[]" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getPermissionId",
    "inputs": [{
      "name": "session",
      "type": "tuple",
      "internalType": "struct Session",
      "components": [
        { "name": "sessionValidator", "type": "address", "internalType": "contract ISessionValidator" },
        { "name": "sessionValidatorInitData", "type": "bytes", "internalType": "bytes" },
        { "name": "salt", "type": "bytes32", "internalType": "bytes32" },
        {
          "name": "userOpPolicies",
          "type": "tuple[]",
          "internalType": "struct PolicyData[]",
          "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
            "name": "initData",
            "type": "bytes",
            "internalType": "bytes"
          }]
        },
        {
          "name": "erc7739Policies",
          "type": "tuple",
          "internalType": "struct ERC7739Data",
          "components": [{
            "name": "allowedERC7739Content",
            "type": "tuple[]",
            "internalType": "struct ERC7739Context[]",
            "components": [{ "name": "appDomainSeparator", "type": "bytes32", "internalType": "bytes32" }, {
              "name": "contentNames",
              "type": "string[]",
              "internalType": "string[]"
            }]
          }, {
            "name": "erc1271Policies",
            "type": "tuple[]",
            "internalType": "struct PolicyData[]",
            "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
              "name": "initData",
              "type": "bytes",
              "internalType": "bytes"
            }]
          }]
        },
        {
          "name": "actions",
          "type": "tuple[]",
          "internalType": "struct ActionData[]",
          "components": [{ "name": "actionTargetSelector", "type": "bytes4", "internalType": "bytes4" }, {
            "name": "actionTarget",
            "type": "address",
            "internalType": "address"
          }, {
            "name": "actionPolicies",
            "type": "tuple[]",
            "internalType": "struct PolicyData[]",
            "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
              "name": "initData",
              "type": "bytes",
              "internalType": "bytes"
            }]
          }]
        },
        { "name": "permitERC4337Paymaster", "type": "bool", "internalType": "bool" },
        { "name": "validAfter", "type": "uint48", "internalType": "uint48" },
        { "name": "validUntil", "type": "uint48", "internalType": "uint48" }
      ]
    }],
    "outputs": [{ "name": "", "type": "bytes32", "internalType": "PermissionId" }],
    "stateMutability": "pure"
  },
  {
    "type": "function",
    "name": "getSessionDigest",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "account",
      "type": "address",
      "internalType": "address"
    }, {
      "name": "session",
      "type": "tuple",
      "internalType": "struct Session",
      "components": [
        { "name": "sessionValidator", "type": "address", "internalType": "contract ISessionValidator" },
        { "name": "sessionValidatorInitData", "type": "bytes", "internalType": "bytes" },
        { "name": "salt", "type": "bytes32", "internalType": "bytes32" },
        {
          "name": "userOpPolicies",
          "type": "tuple[]",
          "internalType": "struct PolicyData[]",
          "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
            "name": "initData",
            "type": "bytes",
            "internalType": "bytes"
          }]
        },
        {
          "name": "erc7739Policies",
          "type": "tuple",
          "internalType": "struct ERC7739Data",
          "components": [{
            "name": "allowedERC7739Content",
            "type": "tuple[]",
            "internalType": "struct ERC7739Context[]",
            "components": [{ "name": "appDomainSeparator", "type": "bytes32", "internalType": "bytes32" }, {
              "name": "contentNames",
              "type": "string[]",
              "internalType": "string[]"
            }]
          }, {
            "name": "erc1271Policies",
            "type": "tuple[]",
            "internalType": "struct PolicyData[]",
            "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
              "name": "initData",
              "type": "bytes",
              "internalType": "bytes"
            }]
          }]
        },
        {
          "name": "actions",
          "type": "tuple[]",
          "internalType": "struct ActionData[]",
          "components": [{ "name": "actionTargetSelector", "type": "bytes4", "internalType": "bytes4" }, {
            "name": "actionTarget",
            "type": "address",
            "internalType": "address"
          }, {
            "name": "actionPolicies",
            "type": "tuple[]",
            "internalType": "struct PolicyData[]",
            "components": [{ "name": "policy", "type": "address", "internalType": "address" }, {
              "name": "initData",
              "type": "bytes",
              "internalType": "bytes"
            }]
          }]
        },
        { "name": "permitERC4337Paymaster", "type": "bool", "internalType": "bool" },
        { "name": "validAfter", "type": "uint48", "internalType": "uint48" },
        { "name": "validUntil", "type": "uint48", "internalType": "uint48" }
      ]
    }, { "name": "mode", "type": "uint8", "internalType": "enum SmartSessionMode" }],
    "outputs": [{ "name": "", "type": "bytes32", "internalType": "bytes32" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getSessionValidatorAndConfig",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }],
    "outputs": [{ "name": "sessionValidator", "type": "address", "internalType": "address" }, {
      "name": "sessionValidatorData",
      "type": "bytes",
      "internalType": "bytes"
    }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getSessionValidity",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "account",
      "type": "address",
      "internalType": "address"
    }],
    "outputs": [{ "name": "validAfter", "type": "uint48", "internalType": "uint48" }, {
      "name": "validUntil",
      "type": "uint48",
      "internalType": "uint48"
    }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "getUserOpPolicies",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }],
    "outputs": [{ "name": "", "type": "address[]", "internalType": "address[]" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "isActionIdEnabled",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }, { "name": "actionId", "type": "bytes32", "internalType": "ActionId" }],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "isActionPolicyEnabled",
    "inputs": [
      { "name": "account", "type": "address", "internalType": "address" },
      { "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" },
      { "name": "actionId", "type": "bytes32", "internalType": "ActionId" },
      { "name": "policy", "type": "address", "internalType": "address" }
    ],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "isERC1271PolicyEnabled",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }, { "name": "policy", "type": "address", "internalType": "address" }],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "isERC7739ContentEnabled",
    "inputs": [
      { "name": "account", "type": "address", "internalType": "address" },
      { "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" },
      { "name": "appDomainSeparator", "type": "bytes32", "internalType": "bytes32" },
      { "name": "content", "type": "string", "internalType": "string" }
    ],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "isISessionValidatorSet",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "account",
      "type": "address",
      "internalType": "address"
    }],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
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
    "stateMutability": "pure"
  },
  {
    "type": "function",
    "name": "isPermissionEnabled",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "account",
      "type": "address",
      "internalType": "address"
    }],
    "outputs": [{ "name": "", "type": "bool", "internalType": "bool" }],
    "stateMutability": "view"
  },
  {
    "type": "function",
    "name": "isUserOpPolicyEnabled",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "permissionId",
      "type": "bytes32",
      "internalType": "PermissionId"
    }, { "name": "policy", "type": "address", "internalType": "address" }],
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
    "outputs": [{ "name": "result", "type": "bytes4", "internalType": "bytes4" }],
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
    "inputs": [{ "name": "", "type": "bytes", "internalType": "bytes" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "removeSession",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "revokeEnableSignature",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }],
    "outputs": [],
    "stateMutability": "nonpayable"
  },
  {
    "type": "function",
    "name": "setPermit4337Paymaster",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "enabled",
      "type": "bool",
      "internalType": "bool"
    }],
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
    "outputs": [{ "name": "", "type": "uint256", "internalType": "ValidationData" }],
    "stateMutability": "nonpayable"
  },
  {
    "type": "event",
    "name": "ActionIdDisabled",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "indexed": false, "internalType": "PermissionId" }, {
      "name": "actionId",
      "type": "bytes32",
      "indexed": false,
      "internalType": "ActionId"
    }, { "name": "smartAccount", "type": "address", "indexed": false, "internalType": "address" }],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "NonceIterated",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "indexed": false, "internalType": "PermissionId" }, {
      "name": "account",
      "type": "address",
      "indexed": false,
      "internalType": "address"
    }, { "name": "newValue", "type": "uint256", "indexed": false, "internalType": "uint256" }],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "PermissionIdPermit4337Paymaster",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "indexed": false, "internalType": "PermissionId" }, {
      "name": "smartAccount",
      "type": "address",
      "indexed": false,
      "internalType": "address"
    }, { "name": "enabled", "type": "bool", "indexed": false, "internalType": "bool" }],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "PolicyDisabled",
    "inputs": [
      { "name": "permissionId", "type": "bytes32", "indexed": false, "internalType": "PermissionId" },
      { "name": "policyType", "type": "uint8", "indexed": false, "internalType": "enum PolicyType" },
      { "name": "policy", "type": "address", "indexed": false, "internalType": "address" },
      { "name": "smartAccount", "type": "address", "indexed": false, "internalType": "address" }
    ],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "PolicyEnabled",
    "inputs": [
      { "name": "permissionId", "type": "bytes32", "indexed": false, "internalType": "PermissionId" },
      { "name": "policyType", "type": "uint8", "indexed": false, "internalType": "enum PolicyType" },
      { "name": "policy", "type": "address", "indexed": false, "internalType": "address" },
      { "name": "smartAccount", "type": "address", "indexed": false, "internalType": "address" }
    ],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "SessionCreated",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "indexed": false, "internalType": "PermissionId" }, {
      "name": "account",
      "type": "address",
      "indexed": false,
      "internalType": "address"
    }],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "SessionRemoved",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "indexed": false, "internalType": "PermissionId" }, {
      "name": "smartAccount",
      "type": "address",
      "indexed": false,
      "internalType": "address"
    }],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "SessionValidatorDisabled",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "indexed": false, "internalType": "PermissionId" }, {
      "name": "sessionValidator",
      "type": "address",
      "indexed": false,
      "internalType": "address"
    }, { "name": "smartAccount", "type": "address", "indexed": false, "internalType": "address" }],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "SessionValidatorEnabled",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "indexed": false, "internalType": "PermissionId" }, {
      "name": "sessionValidator",
      "type": "address",
      "indexed": false,
      "internalType": "address"
    }, { "name": "smartAccount", "type": "address", "indexed": false, "internalType": "address" }],
    "anonymous": false
  },
  {
    "type": "event",
    "name": "SessionValiditySet",
    "inputs": [
      { "name": "permissionId", "type": "bytes32", "indexed": false, "internalType": "PermissionId" },
      { "name": "smartAccount", "type": "address", "indexed": false, "internalType": "address" },
      { "name": "validAfter", "type": "uint48", "indexed": false, "internalType": "uint48" },
      { "name": "validUntil", "type": "uint48", "indexed": false, "internalType": "uint48" }
    ],
    "anonymous": false
  },
  {
    "type": "error",
    "name": "AssociatedArray_OutOfBounds",
    "inputs": [{ "name": "index", "type": "uint256", "internalType": "uint256" }]
  },
  {
    "type": "error",
    "name": "AssociatedArray_OutOfBounds",
    "inputs": [{ "name": "index", "type": "uint256", "internalType": "uint256" }]
  },
  {
    "type": "error",
    "name": "ChainIdMismatch",
    "inputs": [{ "name": "providedChainId", "type": "uint64", "internalType": "uint64" }]
  },
  {
    "type": "error",
    "name": "DataTooLong",
    "inputs": [{ "name": "length", "type": "uint256", "internalType": "uint256" }]
  },
  { "type": "error", "name": "ForbiddenValidationData", "inputs": [] },
  {
    "type": "error",
    "name": "HashMismatch",
    "inputs": [{ "name": "providedHash", "type": "bytes32", "internalType": "bytes32" }, {
      "name": "computedHash",
      "type": "bytes32",
      "internalType": "bytes32"
    }]
  },
  { "type": "error", "name": "InvalidActionId", "inputs": [] },
  { "type": "error", "name": "InvalidData", "inputs": [] },
  {
    "type": "error",
    "name": "InvalidEnableSignature",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "hash",
      "type": "bytes32",
      "internalType": "bytes32"
    }]
  },
  {
    "type": "error",
    "name": "InvalidISessionValidator",
    "inputs": [{ "name": "sessionValidator", "type": "address", "internalType": "contract ISessionValidator" }]
  },
  { "type": "error", "name": "InvalidMode", "inputs": [] },
  {
    "type": "error",
    "name": "InvalidPermissionId",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }]
  },
  { "type": "error", "name": "InvalidSelfCall", "inputs": [] },
  {
    "type": "error",
    "name": "InvalidSession",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }]
  },
  {
    "type": "error",
    "name": "InvalidSessionHookTag",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }]
  },
  {
    "type": "error",
    "name": "InvalidSessionValidity",
    "inputs": [{ "name": "validAfter", "type": "uint48", "internalType": "uint48" }, {
      "name": "validUntil",
      "type": "uint48",
      "internalType": "uint48"
    }]
  },
  { "type": "error", "name": "InvalidTarget", "inputs": [] },
  {
    "type": "error",
    "name": "InvalidUserOpSender",
    "inputs": [{ "name": "sender", "type": "address", "internalType": "address" }]
  },
  { "type": "error", "name": "NoExecutionsInBatch", "inputs": [] },
  {
    "type": "error",
    "name": "NoPoliciesSet",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }]
  },
  {
    "type": "error",
    "name": "PaymasterValidationNotEnabled",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }]
  },
  {
    "type": "error",
    "name": "PolicyViolation",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "policy",
      "type": "address",
      "internalType": "address"
    }]
  },
  {
    "type": "error",
    "name": "SignerNotFound",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "account",
      "type": "address",
      "internalType": "address"
    }]
  },
  {
    "type": "error",
    "name": "SmartSessionModuleAlreadyInstalled",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }]
  },
  {
    "type": "error",
    "name": "UnsupportedAccount",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }]
  },
  {
    "type": "error",
    "name": "UnsupportedCallType",
    "inputs": [{ "name": "callType", "type": "bytes1", "internalType": "bytes1" }]
  },
  { "type": "error", "name": "UnsupportedExecutionType", "inputs": [] },
  {
    "type": "error",
    "name": "UnsupportedPolicy",
    "inputs": [{ "name": "policy", "type": "address", "internalType": "address" }]
  },
  {
    "type": "error",
    "name": "UnsupportedSmartSessionMode",
    "inputs": [{ "name": "mode", "type": "uint8", "internalType": "enum SmartSessionMode" }]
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
    "name": "AssociatedArray_OutOfBounds",
    "inputs": [{ "name": "index", "type": "uint256", "internalType": "uint256" }]
  },
  {
    "type": "error",
    "name": "AssociatedArray_OutOfBounds",
    "inputs": [{ "name": "index", "type": "uint256", "internalType": "uint256" }]
  },
  {
    "type": "error",
    "name": "ChainIdMismatch",
    "inputs": [{ "name": "providedChainId", "type": "uint64", "internalType": "uint64" }]
  },
  {
    "type": "error",
    "name": "DataTooLong",
    "inputs": [{ "name": "length", "type": "uint256", "internalType": "uint256" }]
  },
  { "type": "error", "name": "ForbiddenValidationData", "inputs": [] },
  {
    "type": "error",
    "name": "HashMismatch",
    "inputs": [{ "name": "providedHash", "type": "bytes32", "internalType": "bytes32" }, {
      "name": "computedHash",
      "type": "bytes32",
      "internalType": "bytes32"
    }]
  },
  { "type": "error", "name": "InvalidActionId", "inputs": [] },
  { "type": "error", "name": "InvalidData", "inputs": [] },
  {
    "type": "error",
    "name": "InvalidEnableSignature",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }, {
      "name": "hash",
      "type": "bytes32",
      "internalType": "bytes32"
    }]
  },
  {
    "type": "error",
    "name": "InvalidISessionValidator",
    "inputs": [{ "name": "sessionValidator", "type": "address", "internalType": "contract ISessionValidator" }]
  },
  { "type": "error", "name": "InvalidMode", "inputs": [] },
  {
    "type": "error",
    "name": "InvalidPermissionId",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }]
  },
  { "type": "error", "name": "InvalidSelfCall", "inputs": [] },
  {
    "type": "error",
    "name": "InvalidSession",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }]
  },
  {
    "type": "error",
    "name": "InvalidSessionHookTag",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }]
  },
  {
    "type": "error",
    "name": "InvalidSessionValidity",
    "inputs": [{ "name": "validAfter", "type": "uint48", "internalType": "uint48" }, {
      "name": "validUntil",
      "type": "uint48",
      "internalType": "uint48"
    }]
  },
  { "type": "error", "name": "InvalidTarget", "inputs": [] },
  {
    "type": "error",
    "name": "InvalidUserOpSender",
    "inputs": [{ "name": "sender", "type": "address", "internalType": "address" }]
  },
  { "type": "error", "name": "NoExecutionsInBatch", "inputs": [] },
  {
    "type": "error",
    "name": "NoPoliciesSet",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }]
  },
  {
    "type": "error",
    "name": "PaymasterValidationNotEnabled",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }]
  },
  {
    "type": "error",
    "name": "PolicyViolation",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "policy",
      "type": "address",
      "internalType": "address"
    }]
  },
  {
    "type": "error",
    "name": "SignerNotFound",
    "inputs": [{ "name": "permissionId", "type": "bytes32", "internalType": "PermissionId" }, {
      "name": "account",
      "type": "address",
      "internalType": "address"
    }]
  },
  {
    "type": "error",
    "name": "SmartSessionModuleAlreadyInstalled",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }]
  },
  {
    "type": "error",
    "name": "UnsupportedAccount",
    "inputs": [{ "name": "account", "type": "address", "internalType": "address" }]
  },
  {
    "type": "error",
    "name": "UnsupportedCallType",
    "inputs": [{ "name": "callType", "type": "bytes1", "internalType": "bytes1" }]
  },
  { "type": "error", "name": "UnsupportedExecutionType", "inputs": [] },
  {
    "type": "error",
    "name": "UnsupportedPolicy",
    "inputs": [{ "name": "policy", "type": "address", "internalType": "address" }]
  },
  {
    "type": "error",
    "name": "UnsupportedSmartSessionMode",
    "inputs": [{ "name": "mode", "type": "uint8", "internalType": "enum SmartSessionMode" }]
  }
] as const

/**
 * The CREATE2 address of version 1 of Namera's `SmartSession` contract (`namera.smart-session.v1`),
 * the same on every chain: `v1.address`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const addressV1 = "0x32651a86C9da0C494f6DE9F0A681c5f083f999f4" as const

/**
 * The record of every chain version 1 of Namera's `SmartSession` contract
 * (`namera.smart-session.v1`) is deployed on, keyed by chain id: `v1.deployments`.
 *
 * @stability experimental
 * @category contracts
 * @since 2.0.0
 */
export const deploymentsV1: Contract.Version<typeof abiV1>["deployments"] = {
  1: {
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x547e06b4c21f5faf2910da4f79afd628d8ad9f7c64f3320c0fad311f30bfa991",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x0008d127d6b36f2a15668d09bb742b6475c98c419916861549d3525ef7ee1d64",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x97e6d92177045489627b1fa1136b0890ca6a2c031de537c22890b34f94ef4d58",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x26a37ee78690db9a30b4965dc64fe0b21888041ccc69dbb15a659a35b78bd5e9",
    "blockNumber": /* @__PURE__ */ BigInt("53014219"),
    "blockHash": "0xeaa40afe03246598c319d885426d7537fda4ffc6f23f410d5782394d746f8541",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0xe160fdf2710b134c23e29c1dc0ed41dee52499831c939ed4825c2fd8569abe04",
    "blockNumber": /* @__PURE__ */ BigInt("133948495"),
    "blockHash": "0xab183bfdedc1585541cc5643dd14a7d801e65baa1fd45283c9b38203c9e73a00",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0xddd058fe4acc9ab3a6bcf110ba6291ffa5253474e4c866189c48dbd6daef7567",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x04556eaf42e849c75031585b9b0bc028fb2d482616a9ccf136f7e6af41a45c95",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x79d3c264fdd725681c6a0f66358b43786c46478b1ec58b426bd94d3af9d2a807",
    "blockNumber": /* @__PURE__ */ BigInt("531744888"),
    "blockHash": "0x4b28b8d201ae12a3eced7b01760f3457fbd5ea95a7e55e495e7876904e517510",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  43113: {
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0xdf552e5e443062273d30ca65efd2aa4a8b4b5cbc152aae2a8ee97aa6300dbfa9",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0xebc7a8d8002bb671f86cd42d5f7bcb7fdfdd1a433f401632888bd4dab8d1c9e1",
    "blockNumber": /* @__PURE__ */ BigInt("102666516"),
    "blockHash": "0x37da8ad850f43b396c9142c04295ce1e129f743dff398651d0d0ed8dc671a2d8",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x463964c31e5ed03efb7f3b6f3feb135654c8bd4c26cf63d2d94771dbe0f77d62",
    "blockNumber": /* @__PURE__ */ BigInt("163008071"),
    "blockHash": "0x9055214c3590ba4821bfbbc7bc0205a67066951fb684529c80d30a7cc041c06b",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x5e5c54b4b90cef04802ed00e6eaadf97b714e6d7c8388f6d8afc018b5986530e",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x85b63823faf47adea6c91056b2dbb82fae30977cf9514d703476219bb0128253",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x218603da9009213ed9679fb1bd91d4d3d4abe068c62ca16fb5ebd3e9929de1d5",
    "blockNumber": /* @__PURE__ */ BigInt("333803754"),
    "blockHash": "0xce2006b9606a353467cc7faf6fc994531780efe28a6a2a85182d7b25aa081a45",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "source": {
      "commit": "7c93937007055d26b654fbf1d750e74763df2103",
      "compiler": "0.8.38+commit.1835d247",
      "evmVersion": "cancun",
      "optimizerRuns": 200,
      "viaIR": true
    }
  },
  11155111: {
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0x7367a02f9c04b1c3f367a12f0942d22c64c4997f00215f5ec95ce556d029ac27",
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
    "runtimeCodeHash": "0xa2b02f1a32f79b99e25f89773075cdf9a947beca69b420801d2bab4e55897350",
    "transactionHash": "0xad16da1033a2d17c177727d68fb2667da658e3f7fadf2d43f14d6166488f2379",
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
 * Version 1 of Namera's `SmartSession` contract (`namera.smart-session.v1`): its ABI, CREATE2
 * address and the record of every chain it is deployed on.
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
  "label": "namera.smart-session.v1",
  "address": addressV1,
  "factory": "0x4e59b44847b379578588920cA78FbF26c0B4956C",
  "salt": "0xe5477940b2a0ba409edc569d78a14f3f55213a84dcbc656ead555a2d5e6fe9c9",
  "initcodeHash": "0x1e499e52f64d26bbe2451f2c5e007d922a9995c2383efca95839d46f9b098409",
  "compiler": { "compiler": "0.8.38+commit.1835d247", "evmVersion": "cancun", "optimizerRuns": 200, "viaIR": true },
  "abi": abiV1,
  "deployments": deploymentsV1
}
