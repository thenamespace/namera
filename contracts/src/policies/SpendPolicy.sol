// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {ERC4337} from "solady/accounts/ERC4337.sol";

import {IUserOpPolicy} from "./interfaces/IPolicy.sol";
import {KeyedLimitPolicy} from "./lib/KeyedLimitPolicy.sol";
import {PolicyStorage} from "./lib/PolicyStorage.sol";
import {UserOpCalls} from "./lib/UserOpCalls.sol";

/// @title SpendPolicy
/// @notice ERC-20 budgets per token and period, across every call of a user operation.
/// @dev `initData` is `abi.encode(Limit[])`. Each call to a limited token counts the amount of `transfer` and
/// `transferFrom`, and, when `countApprovals`, of `approve`, `increaseAllowance` and Permit2's `approve` of the token
/// (an approval lets a spender move the tokens later; the SDK always counts them, since an `ApprovalPolicy` caps each
/// approval but not their total). Any other function of a limited token counts as unlimited, failing the budget: the policy can't
/// tell what it moves (`transferAndCall`, `push`, share transfers). The requested amount counts, so fee-on-transfer
/// and rebasing tokens count what was asked, not what moved. Tokens a spender pulls with an allowance given before
/// the session are not seen; an execution policy measuring balances covers them. A token may have several limits
/// (a daily budget and a lifetime one); each is checked and charged. At most 32,767 limits.
///
/// TIP-20 memo transfers (Tempo's `transferWithMemo` and `transferFromWithMemo`) count like `transfer` and
/// `transferFrom`. A limit with `countNative` also counts the native value of every call, as `ceil(value /
/// 10^nativeShift)` units of the token: on a chain whose native currency is the token itself (Arc's USDC, 18 native
/// decimals over the 6 of its ERC-20 interface, `nativeShift` 12), the one balance has one budget whichever interface
/// moves it. `nativeShift` is at most 30, and 0 without `countNative`.
///
/// With a usage key (`abi.encode(Limit[], bytes32 usageKey)`, a non-zero key and at least one limit), every limit
/// counts under the key's scope for the account instead of the configuration's own (`KeyedLimitPolicy`): the sessions
/// of the account whose owner configured the same key share each token's and period's spending, and each checks it
/// against its own limits, so a renewed or second agent doesn't start a fresh budget. The packed form flags it in the
/// first limit's head (`KEYED_LIMITS`) and keeps the key as its last word.
// slither-disable-next-line missing-inheritance
contract SpendPolicy is KeyedLimitPolicy {
    struct Limit {
        address token;
        uint256 amount;
        uint256 period;
        bool countApprovals;
        bool countNative;
        uint8 nativeShift;
    }

    bytes4 internal constant TRANSFER = 0xa9059cbb;
    bytes4 internal constant TRANSFER_FROM = 0x23b872dd;
    bytes4 internal constant APPROVE = 0x095ea7b3;
    bytes4 internal constant INCREASE_ALLOWANCE = 0x39509351;
    /// @dev TIP-20's `transferWithMemo(address,uint256,bytes32)` and `transferFromWithMemo(address,address,uint256,
    /// bytes32)`: the amount sits where it does in `transfer` and `transferFrom`.
    bytes4 internal constant TRANSFER_WITH_MEMO = 0x95777d59;
    bytes4 internal constant TRANSFER_FROM_WITH_MEMO = 0x929c2539;
    /// @dev Uniswap's Permit2 (the same address on every chain) and its `approve(address,address,uint160,uint48)`.
    address internal constant PERMIT2 = 0x000000000022D473030F116dDEE9F6B43aC78BA3;
    bytes4 internal constant PERMIT2_APPROVE = 0x87517c45;
    /// @dev The first limit's head word keeps the number of limits in bits 240..254 (`PackedPolicyBase`).
    uint256 internal constant COUNT_SHIFT = 240;
    uint256 internal constant MAX_LIMITS = (1 << 15) - 1;
    /// @dev Set in the first limit's head word of a configuration with a usage key (above `countApprovals`).
    uint256 internal constant KEYED_LIMITS = 1 << 161;
    /// @dev Set in a limit's head word when it counts native value; its shift sits in the 5 bits above.
    uint256 internal constant COUNT_NATIVE = 1 << 162;
    uint256 internal constant NATIVE_SHIFT_SHIFT = 163;
    uint256 internal constant MAX_NATIVE_SHIFT = 30;

    /// @inheritdoc IUserOpPolicy
    function checkUserOpPolicy(bytes32 id, ERC4337.PackedUserOperation calldata userOp)
        external
        returns (uint256)
    {
        bytes memory packed = _config(id, userOp.sender);
        UserOpCalls.Call[] memory calls = UserOpCalls.decode(userOp.callData, userOp.sender);
        Charge memory c = _begin(userOp);

        (uint256 limitCount, bytes32 scope) = _countAndScope(packed, id);
        uint256 callCount = calls.length;
        for (uint256 i; i < limitCount; ++i) {
            Limit memory limit = _limitAt(packed, i);
            uint256 spent = 0;
            for (uint256 j; j < callCount; ++j) {
                uint256 call = _spent(calls[j], limit);
                // Saturates: an amount no budget can hold fails the budget instead of reverting the check.
                spent = spent > type(uint256).max - call ? type(uint256).max : spent + call;
            }
            _charge(
                c,
                scope,
                userOp.sender,
                bytes32(uint256(uint160(limit.token))),
                limit.amount,
                limit.period,
                spent
            );
        }
        return _end(c);
    }

    /// @dev The number of limits of a packed configuration and the scope their counters are in: the usage key's, or
    /// the configuration's own.
    function _countAndScope(bytes memory packed, bytes32 configId)
        private
        view
        returns (uint256 count, bytes32 scope)
    {
        uint256 head = packed.length == 0 ? 0 : _wordAt(packed, 0);
        count = (head >> COUNT_SHIFT) & MAX_LIMITS;
        scope = head & KEYED_LIMITS == 0
            ? PolicyStorage.configKey(configId, msg.sender)
            : _keyScope(bytes32(_wordAt(packed, 2 * count)), msg.sender);
    }

    /// @dev `abi.encode(Limit[])`, or `abi.encode(Limit[], bytes32 usageKey)`; told apart by the array's offset and
    /// held to their exact lengths, so no trailing bytes are read as a key. Both hold a limit; a key isn't zero.
    function _decode(bytes calldata initData)
        private
        pure
        returns (Limit[] memory limits, bytes32 usageKey)
    {
        if (initData.length < 32) revert InvalidLimit(0);
        bool keyed = uint256(bytes32(initData[:32])) == 0x40;
        if (keyed) {
            (limits, usageKey) = abi.decode(initData, (Limit[], bytes32));
            if (usageKey == bytes32(0)) revert InvalidLimit(0);
        } else {
            limits = abi.decode(initData, (Limit[]));
        }
        // No limits would allow every spend.
        if (limits.length == 0) revert InvalidLimit(0);
        if (limits.length > MAX_LIMITS) revert InvalidLimit(MAX_LIMITS);
        if (initData.length != (keyed ? 96 : 64) + 192 * limits.length) revert InvalidLimit(0);
    }

    function _pack(bytes calldata initData) internal pure override returns (bytes memory packed) {
        (Limit[] memory limits, bytes32 usageKey) = _decode(initData);
        uint256 length = limits.length;
        bool keyed = usageKey != bytes32(0);
        packed = new bytes(64 * length + (keyed ? 32 : 0));
        if (keyed) _setWordAt(packed, 2 * length, uint256(usageKey));
        for (uint256 i; i < length; ++i) {
            Limit memory limit = limits[i];
            if (limit.token == address(0)) revert InvalidLimit(i);
            // Two limits on one token and period would share a counter and charge each spend twice.
            for (uint256 j; j < i; ++j) {
                if (limits[j].token == limit.token && limits[j].period == limit.period) {
                    revert InvalidLimit(i);
                }
            }
            if (
                limit.nativeShift > MAX_NATIVE_SHIFT
                    || (!limit.countNative && limit.nativeShift != 0)
            ) {
                revert InvalidLimit(i);
            }
            uint256 head = uint256(uint160(limit.token)) | (limit.countApprovals ? 1 << 160 : 0)
                | (limit.countNative
                        ? COUNT_NATIVE | (uint256(limit.nativeShift) << NATIVE_SHIFT_SHIFT)
                        : 0);
            if (i == 0) head |= (length << COUNT_SHIFT) | (keyed ? KEYED_LIMITS : 0);
            _setWordAt(packed, 2 * i, head);
            _setWordAt(packed, 2 * i + 1, _packBudget(limit.amount, limit.period, i));
        }
    }

    /// @dev Two words per limit, and the usage key's.
    function _wordCount(uint256 head) internal pure override returns (uint256) {
        return 2 * (head >> COUNT_SHIFT) + (head & KEYED_LIMITS == 0 ? 0 : 1);
    }

    /// @dev A keyed configuration's counters are its usage key's, the word after its limits.
    function _usageScope(bytes32 configId, address multiplexer, address account)
        internal
        view
        override
        returns (bytes32)
    {
        bytes32 key = PolicyStorage.configKey(configId, multiplexer);
        uint256 head = uint256($.words[key][account]) & ~CONFIGURED;
        if (head & KEYED_LIMITS == 0) return key;
        uint256 keyWord = 2 * (head >> COUNT_SHIFT);
        return _keyScope($.words[bytes32(uint256(key) + keyWord)][account], multiplexer);
    }

    /// @dev The `index`th limit of a packed configuration: two words, `nativeShift ‖ countNative ‖ countApprovals ‖
    /// token` (the first also the number of limits) and the budget.
    function _limitAt(bytes memory packed, uint256 index)
        private
        pure
        returns (Limit memory limit)
    {
        uint256 head = _wordAt(packed, 2 * index);
        // The low 160 bits are the token.
        // forge-lint: disable-next-line(unsafe-typecast)
        limit.token = address(uint160(head));
        limit.countApprovals = (head >> 160) & 1 != 0;
        limit.countNative = head & COUNT_NATIVE != 0;
        // Five bits, at most `MAX_NATIVE_SHIFT`.
        // forge-lint: disable-next-line(unsafe-typecast)
        limit.nativeShift = uint8((head >> NATIVE_SHIFT_SHIFT) & 31);
        (limit.amount, limit.period) = _unpackBudget(_wordAt(packed, 2 * index + 1));
    }

    /// @dev The amount `call` spends of `limit.token`: what it moves through the token's interface, plus its native
    /// value for a `countNative` limit. Unlimited (`type(uint256).max`) fails the budget.
    function _spent(UserOpCalls.Call memory call, Limit memory limit)
        private
        pure
        returns (uint256)
    {
        uint256 tokens = _tokenSpent(call, limit);
        if (!limit.countNative || call.value == 0) return tokens;
        uint256 unit = 10 ** limit.nativeShift;
        uint256 native = call.value / unit + (call.value % unit == 0 ? 0 : 1);
        return tokens > type(uint256).max - native ? type(uint256).max : tokens + native;
    }

    /// @dev The amount `call` moves of `limit.token` through its interface. A recognised call too short to hold its
    /// amount, or a function of the token the policy doesn't know, counts as unlimited, so it fails the budget.
    function _tokenSpent(UserOpCalls.Call memory call, Limit memory limit)
        private
        pure
        returns (uint256)
    {
        bytes memory data = call.data;
        if (call.target == PERMIT2) {
            // Permit2's `approve(token, spender, amount, expiration)` lets the spender pull the token through Permit2.
            // The first four bytes are the selector (at least four are there).
            // forge-lint: disable-next-line(unsafe-typecast)
            if (!limit.countApprovals || data.length < 4 || bytes4(data) != PERMIT2_APPROVE) {
                return 0;
            }
            if (data.length < 100) return type(uint256).max;
            // The words hold an `address` and a `uint160`: Permit2's ABI decoder reverts on anything wider.
            // forge-lint: disable-next-line(unsafe-typecast)
            if (address(uint160(_word(data, 4))) != limit.token) return 0;
            // forge-lint: disable-next-line(unsafe-typecast)
            return uint160(_word(data, 68));
        }
        if (call.target != limit.token || data.length == 0) return 0;
        if (data.length < 4) return type(uint256).max;
        // The first four bytes are the selector.
        // forge-lint: disable-next-line(unsafe-typecast)
        bytes4 selector = bytes4(data);
        uint256 offset;
        if (selector == TRANSFER || selector == TRANSFER_WITH_MEMO) {
            offset = 36;
        } else if (selector == TRANSFER_FROM || selector == TRANSFER_FROM_WITH_MEMO) {
            offset = 68;
        } else if (selector == APPROVE || selector == INCREASE_ALLOWANCE) {
            if (!limit.countApprovals) return 0;
            offset = 36;
        } else {
            return type(uint256).max;
        }
        if (data.length < offset + 32) return type(uint256).max;
        return _word(data, offset);
    }

    /// @dev The word at `offset` bytes into `data`, which must hold it.
    function _word(bytes memory data, uint256 offset) private pure returns (uint256 word) {
        assembly ("memory-safe") {
            word := mload(add(add(data, 0x20), offset))
        }
    }
}
