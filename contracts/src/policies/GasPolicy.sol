// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {ERC4337} from "solady/accounts/ERC4337.sol";

import {IUserOpPolicy} from "./interfaces/IPolicy.sol";
import {KeyedLimitPolicy} from "./lib/KeyedLimitPolicy.sol";

/// @title GasPolicy
/// @notice A budget of gas cost per period: each user operation counts its worst case, `maxFeePerGas` times every
/// gas limit it sets (verification, call, pre-verification and the paymaster's), since the actual cost is unknown
/// during validation.
/// @dev `initData` is `abi.encode(uint256 maxCost, uint256 period)`, or `abi.encode(uint256 maxCost, uint256 period,
/// bytes32 usageKey)` to count with every session of the account under that key (`KeyedLimitPolicy`). Sponsored
/// operations count too: the budget limits what the session may consume, whoever pays.
// slither-disable-next-line missing-inheritance
contract GasPolicy is KeyedLimitPolicy {
    bytes32 internal constant TAG = keccak256("namera.gas");

    /// @inheritdoc IUserOpPolicy
    function checkUserOpPolicy(bytes32 id, ERC4337.PackedUserOperation calldata userOp)
        external
        returns (uint256)
    {
        (uint256 maxCost, uint256 period, bytes32 scope) = _keyedBudget(id, userOp.sender);
        Charge memory c = _begin(userOp);
        _charge(c, scope, userOp.sender, TAG, maxCost, period, cost(userOp));
        return _end(c);
    }

    /// @notice The worst-case cost of `userOp` in wei.
    function cost(ERC4337.PackedUserOperation calldata userOp) public pure returns (uint256) {
        uint256 accountGasLimits = uint256(userOp.accountGasLimits);
        // `accountGasLimits` packs verificationGasLimit ‖ callGasLimit, 128 bits each.
        // forge-lint: disable-next-line(unsafe-typecast)
        uint256 callGasLimit = uint128(accountGasLimits);
        uint256 gas = (accountGasLimits >> 128) + callGasLimit + userOp.preVerificationGas;
        // `paymasterAndData` is paymaster ‖ verification gas limit ‖ post-op gas limit (16 bytes each) ‖ data.
        if (userOp.paymasterAndData.length >= 52) {
            // forge-lint: disable-next-line(unsafe-typecast)
            gas += uint128(bytes16(userOp.paymasterAndData[20:36]))
            + uint128(bytes16(userOp.paymasterAndData[36:52]));
        }
        return gas * uint128(uint256(userOp.gasFees));
    }
}
