// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {IActionPolicy} from "./interfaces/IPolicy.sol";
import {PackedPolicyBase} from "./lib/PackedPolicyBase.sol";
import {VALIDATION_FAILED, VALIDATION_SUCCESS} from "./lib/PolicyBase.sol";

/// @title ApprovalPolicy
/// @notice Which spenders a session may approve, and for how much of each token: ERC-20 `approve` on a listed token,
/// and Permit2's `approve(token, spender, amount, expiration)` for a listed token.
/// @dev `initData` is `abi.encode(address[] spenders, Cap[] caps)`, a cap per token, so tokens with different decimals
/// get their own. The call must go to the token itself (ERC-20) or to Permit2, without value. Revoking (amount 0) is
/// always allowed. `increaseAllowance` is refused: repeated calls would add up past the cap, which `approve` (setting
/// the allowance) can't. Listed tokens must be ERC-20: an ERC-721's `approve(spender, tokenId)` has the same selector,
/// and token id 0 would read as a revocation. Any other function fails.
// slither-disable-next-line missing-inheritance
contract ApprovalPolicy is PackedPolicyBase, IActionPolicy {
    struct Cap {
        address token;
        uint256 maxAmount;
    }

    bytes4 internal constant APPROVE = 0x095ea7b3;
    /// @dev Permit2 `approve(address token, address spender, uint160 amount, uint48 expiration)`.
    bytes4 internal constant PERMIT2_APPROVE = 0x87517c45;
    /// @dev Uniswap's Permit2, the same address on every chain.
    address internal constant PERMIT2 = 0x000000000022D473030F116dDEE9F6B43aC78BA3;

    /// @dev Word 0 is `word count (bits 128..254) ‖ number of spenders (low 128 bits)` (`PackedPolicyBase`).
    uint256 private constant COUNT_SHIFT = 128;

    /// @notice A cap names no token, or a token already capped (only the first cap of a token would hold).
    error InvalidCap(uint256 index);

    /// @inheritdoc IActionPolicy
    function checkAction(
        bytes32 id,
        address account,
        address target,
        uint256 value,
        bytes calldata data
    ) external view returns (uint256) {
        bytes memory packed = _config(id, account);
        if (value != 0 || data.length < 4) return VALIDATION_FAILED;
        bytes4 selector = bytes4(data[:4]);

        address token;
        address spender;
        uint256 amount;
        if (selector == APPROVE) {
            if (data.length < 68) return VALIDATION_FAILED;
            token = target;
            (spender, amount) = abi.decode(data[4:68], (address, uint256));
        } else if (selector == PERMIT2_APPROVE && target == PERMIT2) {
            if (data.length < 132) return VALIDATION_FAILED;
            (token, spender, amount) = abi.decode(data[4:100], (address, address, uint160));
        } else {
            return VALIDATION_FAILED;
        }

        (bool listed, uint256 maxAmount) = _cap(packed, token);
        if (!listed) return VALIDATION_FAILED;
        if (amount == 0) return VALIDATION_SUCCESS;
        return
            amount <= maxAmount && _isSpender(packed, spender)
                ? VALIDATION_SUCCESS
                : VALIDATION_FAILED;
    }

    function _supportsKind(bytes4 interfaceId) internal pure override returns (bool) {
        return interfaceId == type(IActionPolicy).interfaceId;
    }

    function _pack(bytes calldata initData) internal pure override returns (bytes memory packed) {
        (address[] memory spenders, Cap[] memory caps) = abi.decode(initData, (address[], Cap[]));
        uint256 words = 1 + spenders.length + 2 * caps.length;
        packed = new bytes(32 * words);
        _setWordAt(packed, 0, (words << COUNT_SHIFT) | spenders.length);
        uint256 spenderCount = spenders.length;
        for (uint256 i; i < spenderCount; ++i) {
            _setWordAt(packed, 1 + i, uint256(uint160(spenders[i])));
        }
        uint256 base = 1 + spenderCount;
        uint256 capCount = caps.length;
        for (uint256 i; i < capCount; ++i) {
            address token = caps[i].token;
            if (token == address(0)) revert InvalidCap(i);
            for (uint256 j; j < i; ++j) {
                if (caps[j].token == token) revert InvalidCap(i);
            }
            _setWordAt(packed, base + 2 * i, uint256(uint160(token)));
            _setWordAt(packed, base + 2 * i + 1, caps[i].maxAmount);
        }
    }

    function _wordCount(uint256 head) internal pure override returns (uint256) {
        return head >> COUNT_SHIFT;
    }

    /// @dev The cap on `token` in a packed configuration: the number of spenders, the spenders, then a
    /// `(token, maxAmount)` pair of words per cap.
    function _cap(bytes memory packed, address token) private pure returns (bool, uint256) {
        uint256 words = packed.length / 32;
        for (uint256 i = 1 + _spenderCount(packed); i < words; i += 2) {
            // The word holds an address (`_pack`).
            // forge-lint: disable-next-line(unsafe-typecast)
            if (address(uint160(_wordAt(packed, i))) == token) {
                return (true, _wordAt(packed, i + 1));
            }
        }
        return (false, 0);
    }

    /// @dev Whether `spender` is among the packed configuration's spenders.
    function _isSpender(bytes memory packed, address spender) private pure returns (bool) {
        uint256 count = _spenderCount(packed);
        for (uint256 i = 1; i <= count; ++i) {
            // The word holds an address (`_pack`).
            // forge-lint: disable-next-line(unsafe-typecast)
            if (address(uint160(_wordAt(packed, i))) == spender) return true;
        }
        return false;
    }

    function _spenderCount(bytes memory packed) private pure returns (uint256) {
        return _wordAt(packed, 0) & type(uint128).max;
    }
}
