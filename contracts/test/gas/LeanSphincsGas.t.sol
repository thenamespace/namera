// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {ERC4337} from "solady/accounts/ERC4337.sol";

import {LeanSphincsValidator} from "src/validators/LeanSphincsValidator.sol";
import {ILeanSphincsValidator} from "src/validators/interfaces/ILeanSphincsValidator.sol";

import {LeanSphincsVectors} from "../utils/LeanSphincsVectors.sol";

/// @notice LeanSphincsValidator's gas per call (`snapshots/LeanSphincs.json`): the frame's gas, with the key's
/// storage cold, as a bundle's first operation of an account sees it.
contract LeanSphincsGasTest is LeanSphincsVectors {
    string internal constant GROUP = "LeanSphincs";

    ILeanSphincsValidator internal validator;
    address internal account = makeAddr("account");

    function setUp() public {
        validator = ILeanSphincsValidator(address(new LeanSphincsValidator()));
        vm.prank(account);
        validator.onInstall(_validatorKey());
    }

    function test_gas_verify() public {
        Vector memory v = _vectors("accepted")[0];
        assertTrue(validator.verify(v.P, v.root, v.m0, v.m1, v.signature));
        vm.snapshotGasLastCall(GROUP, "verify");
    }

    function test_gas_validateUserOp() public {
        (bytes32 userOpHash, bytes memory signature) = _fixture("userOp");
        ERC4337.PackedUserOperation memory op;
        op.sender = account;
        op.signature = signature;
        vm.prank(account);
        assertEq(validator.validateUserOp(op, userOpHash), 0);
        vm.snapshotGasLastCall(GROUP, "validateUserOp");
    }

    function test_gas_isValidSignatureWithSender() public {
        (bytes32 hash, bytes memory signature) = _fixture("bare");
        vm.prank(account);
        assertEq(validator.isValidSignatureWithSender(account, hash, signature), bytes4(0x1626ba7e));
        vm.snapshotGasLastCall(GROUP, "isValidSignatureWithSender");
    }

    function test_gas_setPublicKey() public {
        vm.prank(account);
        validator.setPublicKey(abi.encodePacked(keccak256("next"), bytes4(0x01020304)));
        vm.snapshotGasLastCall(GROUP, "setPublicKey");
    }
}
