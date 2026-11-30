// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {ERC4337} from "solady/accounts/ERC4337.sol";

import {IUserOpPolicy} from "src/policies/interfaces/IPolicy.sol";
import {PackedPolicyBase} from "src/policies/lib/PackedPolicyBase.sol";
import {VALIDATION_FAILED, VALIDATION_SUCCESS} from "src/policies/lib/PolicyBase.sol";

import {MockERC20} from "../utils/mocks/MockERC20.sol";

/// Uniswap V3 SwapRouter-shaped mock: static tuple params, pulls tokenIn, mints tokenOut.
contract MockRouter {
    struct ExactInputSingleParams {
        address tokenIn;
        address tokenOut;
        uint24 fee;
        address recipient;
        uint256 deadline;
        uint256 amountIn;
        uint256 amountOutMinimum;
        uint160 sqrtPriceLimitX96;
    }

    function exactInputSingle(ExactInputSingleParams calldata p)
        external
        payable
        returns (uint256)
    {
        MockERC20(p.tokenIn).transferFrom(msg.sender, address(this), p.amountIn);
        MockERC20(p.tokenOut).mint(p.recipient, p.amountIn);
        return p.amountIn;
    }
}

/// Paymaster that sponsors everything (EntryPoint v0.7 IPaymaster shape).
contract MockPaymaster {
    function validatePaymasterUserOp(ERC4337.PackedUserOperation calldata, bytes32, uint256)
        external
        pure
        returns (bytes memory context, uint256 validationData)
    {
        return ("", 0);
    }

    function postOp(uint8, bytes calldata, uint256, uint256) external {}
}

/// Stand-in for the RIP-7212 precompile that only answers "valid": isolates the validator's own cost.
contract P256AlwaysValid {
    fallback(bytes calldata) external returns (bytes memory) {
        return abi.encode(uint256(1));
    }
}

/// A downstream user operation policy on PackedPolicyBase with a fixed ten-word configuration
/// (`abi.encode(uint256[10])`, word 0 below 2^255), which every check reads: the shape of an integrator's own policy,
/// for the gas of a session that carries two.
contract WordsPolicy is PackedPolicyBase, IUserOpPolicy {
    function checkUserOpPolicy(bytes32 id, ERC4337.PackedUserOperation calldata userOp)
        external
        view
        returns (uint256)
    {
        bytes memory packed = _config(id, userOp.sender);
        return _wordAt(packed, 9) == 0 ? VALIDATION_FAILED : VALIDATION_SUCCESS;
    }

    function _supportsKind(bytes4 interfaceId) internal pure override returns (bool) {
        return interfaceId == type(IUserOpPolicy).interfaceId;
    }

    function _pack(bytes calldata initData) internal pure override returns (bytes memory) {
        return abi.encode(abi.decode(initData, (uint256[10])));
    }

    function _wordCount(uint256) internal pure override returns (uint256) {
        return 10;
    }
}
