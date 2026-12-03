// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {LimitPolicy} from "./LimitPolicy.sol";
import {PolicyStorage} from "./PolicyStorage.sol";

/// @notice A limit policy with one budget whose usage sessions may share: configured with a usage key, a session
/// counts under `(usage key, multiplexer)` for its account instead of under its own configuration, so a renewal (a
/// new session, a new key, the same usage key) keeps the period's usage.
/// @dev `initData` is `abi.encode(uint256 amount, uint256 period)`, or `abi.encode(uint256 amount, uint256 period,
/// bytes32 usageKey)` with a non-zero key; any other length is refused. A keyed configuration is two words: the budget with `KEYED` set, then the usage key. Budgets
/// clamp at 2^207 - 1, below `KEYED`.
///
/// Sharing: every session of one account whose owner configured the same usage key (and the same period) draws on one
/// counter, each checking it against its own budget. Only the owner configures a session's policies (its ENABLE
/// signature or its own call covers `initData`), so a session can't join a key. Counters are still keyed by the
/// account (the innermost mapping key, which also keeps them ERC-7562 associated) and by the multiplexer, so a usage
/// key never reaches another account or another caller of the policy. Changing a session's usage key moves it to that
/// key's counter.
abstract contract KeyedLimitPolicy is LimitPolicy {
    /// @dev Set in the budget word of a configuration with a usage key.
    uint256 internal constant KEYED = 1 << 207;
    uint256 private constant MAX_BUDGET = KEYED - 1;
    /// @dev Separates usage-key scopes from configuration keys (a 64-byte preimage).
    bytes32 private constant USAGE_KEY = keccak256("namera.usage-key");

    /// @notice What `account` has used of what `tag` counts in the period of `period` seconds containing `time`, under
    /// `usageKey` as `multiplexer`'s sessions share it. `usage` reads the same counter for a keyed configuration.
    function usageOfKey(
        bytes32 usageKey,
        address multiplexer,
        address account,
        bytes32 tag,
        uint256 period,
        uint256 time
    ) external view returns (uint256) {
        return _usage(_keyScope(usageKey, multiplexer), account, tag, period, time);
    }

    /// @dev The budget of `configId` and the scope its usage counts in.
    function _keyedBudget(bytes32 configId, address account)
        internal
        view
        returns (uint256 amount, uint256 period, bytes32 scope)
    {
        bytes memory packed = _config(configId, account);
        uint256 word = _wordAt(packed, 0);
        (amount, period) = _unpackBudget(word);
        if (word & KEYED == 0) {
            return (amount, period, PolicyStorage.configKey(configId, msg.sender));
        }
        return (amount & MAX_BUDGET, period, _keyScope(bytes32(_wordAt(packed, 1)), msg.sender));
    }

    /// @dev A keyed configuration's counters are its usage key's.
    function _usageScope(bytes32 configId, address multiplexer, address account)
        internal
        view
        virtual
        override
        returns (bytes32)
    {
        bytes32 key = PolicyStorage.configKey(configId, multiplexer);
        if (uint256($.words[key][account]) & KEYED == 0) return key;
        return _keyScope($.words[bytes32(uint256(key) + 1)][account], multiplexer);
    }

    /// @dev Exactly two or three words: any other length would let trailing bytes read as a usage key. The zero key is
    /// refused, so a zero third word never puts sessions on one shared counter by mistake.
    function _pack(bytes calldata initData) internal pure virtual override returns (bytes memory) {
        if (initData.length == 64) {
            (uint256 amount, uint256 period) = abi.decode(initData, (uint256, uint256));
            return abi.encode(_packBudget(_clamp(amount), period, 0));
        }
        if (initData.length != 96) revert InvalidLimit(0);
        (uint256 keyedAmount, uint256 keyedPeriod, bytes32 usageKey) =
            abi.decode(initData, (uint256, uint256, bytes32));
        if (usageKey == bytes32(0)) revert InvalidLimit(0);
        return abi.encode(_packBudget(_clamp(keyedAmount), keyedPeriod, 0) | KEYED, usageKey);
    }

    function _wordCount(uint256 head) internal pure virtual override returns (uint256) {
        return head & KEYED == 0 ? 1 : 2;
    }

    /// @dev The scope of the counters `multiplexer`'s sessions share under `usageKey`.
    function _keyScope(bytes32 usageKey, address multiplexer) internal pure returns (bytes32) {
        return keccak256(abi.encode(USAGE_KEY, usageKey, multiplexer));
    }

    function _clamp(uint256 amount) private pure returns (uint256) {
        return amount > MAX_BUDGET ? MAX_BUDGET : amount;
    }
}
