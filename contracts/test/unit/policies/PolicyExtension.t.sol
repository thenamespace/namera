// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {Test} from "forge-std/Test.sol";
import {ERC4337} from "solady/accounts/ERC4337.sol";
import {SSTORE2} from "solady/utils/SSTORE2.sol";

import {IUserOpPolicy} from "src/policies/interfaces/IPolicy.sol";
import {PackedPolicyBase} from "src/policies/lib/PackedPolicyBase.sol";
import {VALIDATION_FAILED, VALIDATION_SUCCESS} from "src/policies/lib/PolicyBase.sol";

/// @dev A downstream policy that keeps a large configuration in a content-addressed SSTORE2 data contract, written
/// the first time the configuration is set (its `_pack` writes state), and stores only the pointer. Its check reads
/// the data contract's code. Within ERC-7562, the data contract must exist before an ENABLE-mode operation sets it.
contract PointerPolicy is PackedPolicyBase, IUserOpPolicy {
    function checkUserOpPolicy(bytes32 id, ERC4337.PackedUserOperation calldata userOp)
        external
        view
        returns (uint256)
    {
        bytes memory data = SSTORE2.read(pointerOf(id, userOp.sender));
        return data.length == 0 ? VALIDATION_FAILED : VALIDATION_SUCCESS;
    }

    function pointerOf(bytes32 id, address account) public view returns (address) {
        // The low 160 bits hold the pointer (`_pack`).
        // forge-lint: disable-next-line(unsafe-typecast)
        return address(uint160(_wordAt(_config(id, account), 0)));
    }

    function _supportsKind(bytes4 interfaceId) internal pure override returns (bool) {
        return interfaceId == type(IUserOpPolicy).interfaceId;
    }

    function _pack(bytes calldata initData) internal override returns (bytes memory) {
        bytes32 salt = keccak256(initData);
        address pointer = SSTORE2.predictCounterfactualAddress(initData, salt);
        if (pointer.code.length == 0) SSTORE2.writeCounterfactual(initData, salt);
        return abi.encode(pointer);
    }

    function _wordCount(uint256) internal pure override returns (uint256) {
        return 1;
    }
}

/// @notice `PolicyBase`'s hooks let a policy keep its configuration elsewhere: a state-changing `_pack`.
contract PolicyExtensionTest is Test {
    PointerPolicy internal policy = new PointerPolicy();

    function _op(address sender) internal pure returns (ERC4337.PackedUserOperation memory op) {
        op.sender = sender;
    }

    function test_aStateChangingPackKeepsTheConfigInASharedDataContract() public {
        address alice = makeAddr("alice");
        address bob = makeAddr("bob");
        bytes memory config = abi.encode(new uint256[](40));

        policy.initializeWithMultiplexer(alice, "a", config);
        policy.initializeWithMultiplexer(bob, "b", config);

        address pointer = policy.pointerOf("a", alice);
        assertEq(policy.pointerOf("b", bob), pointer);
        assertEq(SSTORE2.read(pointer), config);
        assertEq(policy.checkUserOpPolicy("a", _op(alice)), VALIDATION_SUCCESS);
        assertEq(policy.checkUserOpPolicy("b", _op(bob)), VALIDATION_SUCCESS);
    }
}
