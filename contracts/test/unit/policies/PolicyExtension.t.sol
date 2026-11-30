// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {Test} from "forge-std/Test.sol";
import {ERC4337} from "solady/accounts/ERC4337.sol";
import {SSTORE2} from "solady/utils/SSTORE2.sol";

import {VALIDATION_SUCCESS} from "src/policies/lib/PolicyBase.sol";

import {PointerPolicy} from "../../utils/PointerPolicy.sol";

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

    function test_twoSessionsOfOneAccountWithOneConfigShareOneDataContract() public {
        address alice = makeAddr("alice");
        bytes memory config = abi.encode(new uint256[](40));

        policy.initializeWithMultiplexer(alice, "first", config);
        uint256 before = gasleft();
        policy.initializeWithMultiplexer(alice, "renewed", config);
        uint256 second = before - gasleft();

        assertEq(policy.pointerOf("renewed", alice), policy.pointerOf("first", alice));
        // The second configuration writes only its pointer: no data contract is created again.
        assertLt(second, 60_000);
    }

    /// @dev The devnet's ERC-7562 test deploys `PointerPolicy` from this file; it must stay the current build.
    function test_theDevnetsPointerPolicyIsTheCurrentBuild() public view {
        assertEq(
            vm.trim(vm.readFile("test/fixtures/pointer-policy.initcode.hex")),
            vm.toString(type(PointerPolicy).creationCode),
            "stale: forge inspect test/utils/PointerPolicy.sol:PointerPolicy bytecode > test/fixtures/pointer-policy.initcode.hex"
        );
    }
}
