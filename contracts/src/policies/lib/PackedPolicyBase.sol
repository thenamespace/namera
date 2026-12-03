// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {PolicyBase} from "./PolicyBase.sol";
import {PolicyStorage} from "./PolicyStorage.sol";

/// @notice A policy base whose packed configuration describes itself: no length word, so every check reads one slot
/// less and every ENABLE writes one less (2.1k and 22.1k gas per policy).
/// @dev `_pack` returns whole words and leaves bit 255 of word 0 clear: the stored word 0 carries `CONFIGURED`, so an
/// unset configuration (0) reads as absent. A policy whose configuration varies in length keeps its word count in
/// spare bits of word 0, which `_pack` sets and `_wordCount` reads back; `_config` returns word 0 without
/// `CONFIGURED`, count bits included, so checks mask them. A shorter re-initialisation leaves the earlier words past
/// its end, which are never read.
abstract contract PackedPolicyBase is PolicyBase {
    using PolicyStorage for PolicyStorage.Layout;

    /// @dev Set in word 0 of every stored configuration.
    uint256 internal constant CONFIGURED = 1 << 255;

    /// @notice `_pack` set bit 255 of word 0, which the stored form needs for `CONFIGURED`, or returned a form that isn't
    /// whole words or that `_wordCount` doesn't read back exactly.
    error InvalidPackedConfig();

    /// @inheritdoc PolicyBase
    function initializeWithMultiplexer(address account, bytes32 configId, bytes calldata initData)
        external
        virtual
        override
    {
        bytes memory packed = _pack(initData);
        // Without a length word, `_wordCount` alone says what `_config` reads: it must read back exactly these words,
        // or a check would read an earlier, longer configuration's words or drop bytes.
        uint256 words = packed.length / 32;
        uint256 head = words == 0 ? 0 : _wordAt(packed, 0);
        if (packed.length % 32 != 0 || head & CONFIGURED != 0 || _wordCount(head) != words) {
            revert InvalidPackedConfig();
        }
        $.writeWords(PolicyStorage.configKey(configId, msg.sender), account, packed, CONFIGURED);
        // Only an override of `_pack` calls out (to write a data contract, say), before anything is stored; state is
        // keyed by `msg.sender`, so a reentrant call can't change this caller's configuration.
        // forge-lint: disable-next-line(reentrancy-events)
        emit PolicySet(configId, msg.sender, account);
    }

    /// @dev The number of words of a configuration whose word 0 is `head` (`CONFIGURED` cleared).
    function _wordCount(uint256 head) internal view virtual returns (uint256);

    /// @inheritdoc PolicyBase
    function _config(bytes32 configId, address account)
        internal
        view
        virtual
        override
        returns (bytes memory packed)
    {
        bytes32 key = PolicyStorage.configKey(configId, msg.sender);
        uint256 head = uint256($.words[key][account]);
        if (head == 0) revert PolicyNotInitialized(configId, msg.sender, account);
        head &= ~CONFIGURED;
        return $.readWords(key, account, head, _wordCount(head));
    }
}
