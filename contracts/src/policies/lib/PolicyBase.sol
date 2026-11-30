// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {IPolicy} from "../interfaces/IPolicy.sol";
import {PolicyStorage} from "./PolicyStorage.sol";

/// @dev ERC-4337 validation data: valid without time bounds, and failed.
uint256 constant VALIDATION_SUCCESS = 0;
uint256 constant VALIDATION_FAILED = 1;

/// @notice What every Namera policy shares: its configuration storage, ERC-165 and the validation results.
/// @dev State is keyed by the multiplexer (`msg.sender`, Smart Sessions), the configuration id and the account,
/// so one deployment serves every account and session. By default a configuration is `_pack`'s bytes after a length
/// word (`PolicyStorage.write`); `PackedPolicyBase` drops the length word for configurations of whole words.
///
/// A policy built on this base may keep its configuration elsewhere by overriding the hooks: `_pack` may read and
/// write state (`initializeWithMultiplexer` runs it during ENABLE's validation or in an owner's call), and
/// `initializeWithMultiplexer` and `_config` are virtual. A configuration kept in a data contract (SSTORE2) works
/// within ERC-7562 only if that contract already exists when an ENABLE-mode user operation configures the policy:
/// validation may not CREATE2 (only the sender's factory does, OP-031), while reading a deployed contract's code
/// (EXTCODECOPY) is allowed (OP-041 refuses only addresses without code). Its pointer belongs in this base's
/// account-associated storage.
abstract contract PolicyBase is IPolicy {
    using PolicyStorage for PolicyStorage.Layout;

    PolicyStorage.Layout internal $;

    /// @inheritdoc IPolicy
    function supportsInterface(bytes4 interfaceId) external pure returns (bool) {
        return interfaceId == type(IPolicy).interfaceId || interfaceId == 0x01ffc9a7
            || _supportsKind(interfaceId);
    }

    /// @inheritdoc IPolicy
    function initializeWithMultiplexer(address account, bytes32 configId, bytes calldata initData)
        external
        virtual
    {
        $.write(PolicyStorage.configKey(configId, msg.sender), account, _pack(initData));
        emit PolicySet(configId, msg.sender, account);
    }

    /// @dev The interface ids this policy implements besides IPolicy and ERC-165.
    function _supportsKind(bytes4 interfaceId) internal pure virtual returns (bool);

    /// @dev What the policy stores of `initData`, its ABI configuration: a packed form its checks read back with
    /// fewer storage reads (each word read costs 2,100 gas cold). Reverts if `initData` cannot configure the policy.
    /// Not `pure`, so an override may read or write state; Namera's own are `pure`.
    function _pack(bytes calldata initData) internal virtual returns (bytes memory);

    /// @dev The packed configuration `msg.sender` set for `account` and `configId`; reverts if there is none.
    function _config(bytes32 configId, address account)
        internal
        view
        virtual
        returns (bytes memory packed)
    {
        bool exists;
        (exists, packed) = $.read(PolicyStorage.configKey(configId, msg.sender), account);
        if (!exists) revert PolicyNotInitialized(configId, msg.sender, account);
    }

    /// @dev The `index`th 32-byte word of `packed`, which must hold it.
    function _wordAt(bytes memory packed, uint256 index) internal pure returns (uint256 word) {
        assembly ("memory-safe") {
            word := mload(add(add(packed, 0x20), shl(5, index)))
        }
    }

    /// @dev Sets the `index`th 32-byte word of `packed`, which must hold it.
    function _setWordAt(bytes memory packed, uint256 index, uint256 word) internal pure {
        assembly ("memory-safe") {
            mstore(add(add(packed, 0x20), shl(5, index)), word)
        }
    }

    /// @dev `account`'s word of `counter` (a key derived from the configuration and period).
    function _counterOf(bytes32 counter, address account) internal view returns (uint256) {
        return $.counters[counter][account];
    }

    /// @dev Sets `account`'s word of `counter`.
    function _setCounter(bytes32 counter, address account, uint256 word) internal {
        $.counters[counter][account] = word;
    }
}
