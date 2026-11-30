// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {Test} from "forge-std/Test.sol";
import {ECDSA} from "solady/utils/ECDSA.sol";

import {ECDSASessionValidator} from "src/validators/ECDSASessionValidator.sol";

import {SessionBuilder} from "../../utils/SessionBuilder.sol";

contract ECDSASessionValidatorTest is Test {
    bytes32 internal constant HASH = keccak256("user operation hash");

    ECDSASessionValidator internal validator;
    uint256[] internal keys;
    address[] internal signers;

    function setUp() public {
        validator = new ECDSASessionValidator();
        for (uint256 i; i < 3; ++i) {
            (address signer, uint256 key) = makeAddrAndKey(string.concat("signer", vm.toString(i)));
            keys.push(key);
            signers.push(signer);
        }
        _sortByAddress();
    }

    function test_isStatelessValidatorModule() public view {
        assertTrue(validator.isModuleType(7));
        assertFalse(validator.isModuleType(1));
        assertFalse(validator.isModuleType(8));
    }

    function test_oneOfOne_isValid() public view {
        bytes memory config = _config(1, _signers(1));

        assertTrue(validator.validateSignatureWithData(HASH, _sign(0), config));
    }

    function test_twoOfThree_isValid() public view {
        bytes memory signature = abi.encodePacked(_sign(0), _sign(2));

        assertTrue(validator.validateSignatureWithData(HASH, signature, _config(2, signers)));
    }

    function test_signaturesOutOfOrder_areInvalid() public view {
        bytes memory signature = abi.encodePacked(_sign(2), _sign(0));

        assertFalse(validator.validateSignatureWithData(HASH, signature, _config(2, signers)));
    }

    function test_duplicateSigner_isInvalid() public view {
        bytes memory signature = abi.encodePacked(_sign(1), _sign(1));

        assertFalse(validator.validateSignatureWithData(HASH, signature, _config(2, signers)));
    }

    function test_signerNotInConfig_isInvalid() public {
        (, uint256 outsider) = makeAddrAndKey("outsider");
        bytes memory signature = _signWith(outsider, HASH);

        assertFalse(validator.validateSignatureWithData(HASH, signature, _config(1, signers)));
    }

    function test_signatureOverRawHash_isInvalid() public view {
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(keys[0], HASH);

        assertFalse(
            validator.validateSignatureWithData(
                HASH, abi.encodePacked(r, s, v), _config(1, signers)
            )
        );
    }

    function test_zeroThreshold_isInvalid() public view {
        assertFalse(validator.validateSignatureWithData(HASH, "", _config(0, signers)));
    }

    function test_thresholdAboveSignerCount_isInvalid() public view {
        bytes memory signature = abi.encodePacked(_sign(0), _sign(1));

        assertFalse(validator.validateSignatureWithData(HASH, signature, _config(2, _signers(1))));
    }

    function test_wrongSignatureLength_isInvalid() public view {
        bytes memory signature = abi.encodePacked(_sign(0), bytes1(0));

        assertFalse(validator.validateSignatureWithData(HASH, signature, _config(1, signers)));
    }

    function test_fewerSignaturesThanThreshold_areInvalid() public view {
        assertFalse(validator.validateSignatureWithData(HASH, _sign(0), _config(2, signers)));
    }

    /// @dev Regression (internal review, leads): the malleable twin of a valid signature (high s, flipped v) is
    /// refused, so a signature's bytes can't be altered.
    function test_highS_isInvalid() public view {
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(keys[0], ECDSA.toEthSignedMessageHash(HASH));
        uint256 n = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141;
        bytes memory twin =
            abi.encodePacked(r, bytes32(n - uint256(s)), v == 27 ? uint8(28) : uint8(27));

        assertTrue(
            validator.validateSignatureWithData(
                HASH, abi.encodePacked(r, s, v), _config(1, signers)
            )
        );
        assertFalse(validator.validateSignatureWithData(HASH, twin, _config(1, signers)));
    }

    function test_malformedSignature_isInvalid() public view {
        assertFalse(validator.validateSignatureWithData(HASH, new bytes(65), _config(1, signers)));
    }

    /// @dev A config is `uint8 threshold ‖ signer × n` exactly: one byte more or less, no signer, or the earlier
    /// `abi.encode(threshold, signers)` form validates nothing.
    function test_configOfAnyOtherShape_isInvalid() public view {
        bytes memory config = _config(1, signers);
        bytes memory signature = _sign(0);

        assertFalse(validator.validateSignatureWithData(HASH, signature, ""));
        assertFalse(validator.validateSignatureWithData(HASH, signature, hex"01"));
        assertFalse(
            validator.validateSignatureWithData(
                HASH, signature, abi.encodePacked(config, bytes1(0))
            )
        );
        assertFalse(
            validator.validateSignatureWithData(HASH, signature, _slice(config, config.length - 1))
        );
        assertFalse(
            validator.validateSignatureWithData(HASH, signature, abi.encode(uint256(1), signers))
        );
    }

    /// @dev The largest config Smart Sessions stores (2,304 bytes) holds 115 signers; any of them signs.
    function test_largestConfig_115Signers_isValid() public view {
        address[] memory many = new address[](115);
        for (uint256 i; i < 115; ++i) {
            many[i] = address(uint160(i + 1));
        }
        many[114] = signers[2];
        bytes memory config = _config(1, many);
        assertEq(config.length, 2301);

        assertTrue(validator.validateSignatureWithData(HASH, _sign(2), config));
    }

    /// @dev Encode a k-of-n config, then the validator reads it back: the first `threshold` signers' signatures, in
    /// order, validate, and a config without the last signer refuses that signer.
    function testFuzz_packedConfigRoundTrips(uint256 threshold, uint256 count, bytes32 hash)
        public
        view
    {
        count = bound(count, 1, 3);
        threshold = bound(threshold, 1, count);
        bytes memory signature;
        for (uint256 i; i < threshold; ++i) {
            signature = abi.encodePacked(signature, _signWith(keys[i], hash));
        }

        assertTrue(
            validator.validateSignatureWithData(
                hash, signature, _config(threshold, _signers(count))
            )
        );
        if (threshold == count && count > 1) {
            assertFalse(
                validator.validateSignatureWithData(
                    hash, signature, _config(threshold, _signers(count - 1))
                )
            );
        }
    }

    function _slice(bytes memory data, uint256 length) internal pure returns (bytes memory out) {
        out = new bytes(length);
        for (uint256 i; i < length; ++i) {
            out[i] = data[i];
        }
    }

    function testFuzz_onlyTheSignedHashValidates(bytes32 hash, bytes32 otherHash) public view {
        vm.assume(hash != otherHash);
        bytes memory signature = _signWith(keys[0], hash);

        assertTrue(validator.validateSignatureWithData(hash, signature, _config(1, signers)));
        assertFalse(validator.validateSignatureWithData(otherHash, signature, _config(1, signers)));
    }

    function _sign(uint256 index) internal view returns (bytes memory) {
        return _signWith(keys[index], HASH);
    }

    function _signWith(uint256 key, bytes32 hash) internal pure returns (bytes memory) {
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(key, ECDSA.toEthSignedMessageHash(hash));
        return abi.encodePacked(r, s, v);
    }

    function _config(uint256 threshold, address[] memory configSigners)
        internal
        pure
        returns (bytes memory)
    {
        return SessionBuilder.ecdsaConfig(threshold, configSigners);
    }

    function _signers(uint256 count) internal view returns (address[] memory subset) {
        subset = new address[](count);
        for (uint256 i; i < count; ++i) {
            subset[i] = signers[i];
        }
    }

    /// @dev Keeps `signers` ascending and `keys` aligned with it.
    function _sortByAddress() internal {
        for (uint256 i; i < signers.length; ++i) {
            for (uint256 j = i + 1; j < signers.length; ++j) {
                if (signers[j] < signers[i]) {
                    (signers[i], signers[j]) = (signers[j], signers[i]);
                    (keys[i], keys[j]) = (keys[j], keys[i]);
                }
            }
        }
    }
}
