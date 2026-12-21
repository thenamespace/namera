// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {LeanSphincs} from "lean-sphincs/evm/src/LeanSphincs.sol";
import {LeanSphincsValidator} from "src/validators/LeanSphincsValidator.sol";
import {ILeanSphincsValidator} from "src/validators/interfaces/ILeanSphincsValidator.sol";

import {LeanSphincsVectors} from "../../utils/LeanSphincsVectors.sol";

/// @dev The generated verification core through `verify`, against ethereum/lean-sphincs's oracle verifier
/// (`LeanSphincs.sol` at 164608f, through Soldeer): its vectors, and every answer to the same calldata.
contract LeanSphincsVerifyTest is LeanSphincsVectors {
    ILeanSphincsValidator internal validator;
    address internal oracle;

    function setUp() public {
        validator = ILeanSphincsValidator(address(new LeanSphincsValidator()));
        oracle = address(new LeanSphincs());
    }

    /// The answer of `verifier` to `call`: true, false, or a failure of the test when it reverts or answers otherwise.
    function _answer(address verifier, bytes memory call) internal view returns (bool) {
        (bool ok, bytes memory answer) = verifier.staticcall(call);
        assertTrue(ok, "the verifier reverted");
        assertEq(answer.length, 32, "the answer is one word");
        uint256 word = abi.decode(answer, (uint256));
        assertTrue(word <= 1, "the answer is a bool");
        return word == 1;
    }

    /// Both verifiers' answer to `call`, which must agree.
    function _agree(bytes memory call) internal view returns (bool valid) {
        valid = _answer(address(validator), call);
        assertEq(valid, _answer(oracle, call), "disagrees with the oracle");
    }

    function _call(Vector memory v) internal pure returns (bytes memory) {
        return abi.encodeCall(ILeanSphincsValidator.verify, (v.P, v.root, v.m0, v.m1, v.signature));
    }

    function test_acceptsTheReferenceSignatures() public view {
        Vector[] memory vectors = _vectors("accepted");
        assertEq(vectors.length, 4);
        for (uint256 i; i < vectors.length; ++i) {
            assertTrue(_agree(_call(vectors[i])), vm.toString(i));
        }
    }

    /// Off-target digit sums (only the sum check rejects them) and keys with a root bit flipped (only the comparison
    /// with the root does).
    function test_refusesTheReferenceForgeries() public view {
        Vector[] memory vectors = _vectors("rejected");
        assertEq(vectors.length, 5);
        for (uint256 i; i < vectors.length; ++i) {
            assertFalse(_agree(_call(vectors[i])), vm.toString(i));
        }
    }

    /// The low bytes of P, the root and m1 must be zero.
    function test_refusesKeysAndMessagesWithLowBytesSet() public view {
        Vector memory v = _vectors("accepted")[0];
        bytes32 low = bytes32(uint256(1));
        assertFalse(
            _agree(
                abi.encodeCall(
                    ILeanSphincsValidator.verify, (v.P | low, v.root, v.m0, v.m1, v.signature)
                )
            )
        );
        assertFalse(
            _agree(
                abi.encodeCall(
                    ILeanSphincsValidator.verify, (v.P, v.root | low, v.m0, v.m1, v.signature)
                )
            )
        );
        assertFalse(
            _agree(
                abi.encodeCall(
                    ILeanSphincsValidator.verify, (v.P, v.root, v.m0, v.m1 | low, v.signature)
                )
            )
        );
    }

    /// Any flipped bit of the key, the message or the signature, and any other length, gets the same answer from both.
    function testFuzz_agreesOnTamperedCalls(
        uint256 vector,
        uint256 position,
        uint8 bit,
        uint16 length
    ) public view {
        Vector[] memory vectors = _vectors("accepted");
        bytes memory call = _call(vectors[vector % vectors.length]);
        if (length % 8 == 0) {
            // A signature of another length: its length word, and the bytes the encoding carries.
            uint256 other = bound(length, 0, SIGNATURE_LENGTH + 64);
            Vector memory v = vectors[vector % vectors.length];
            bytes memory signature = new bytes(other);
            for (uint256 i; i < other && i < SIGNATURE_LENGTH; ++i) {
                signature[i] = v.signature[i];
            }
            call =
                abi.encodeCall(ILeanSphincsValidator.verify, (v.P, v.root, v.m0, v.m1, signature));
        } else {
            // From the key's first byte on (the selector and the offset word are left alone).
            position = bound(position, 4, call.length - 1);
            if (position >= 0x84 && position < 0xc4) position = 0x84 + 0x40; // not the offset and length words
            call[position] ^= bytes1(uint8(1) << (bit % 8));
        }
        _agree(call);
    }
}
