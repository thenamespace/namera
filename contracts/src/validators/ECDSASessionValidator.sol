// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {ECDSA} from "solady/utils/ECDSA.sol";

/// @title ECDSASessionValidator
/// @notice Stateless (ERC-7579 module type 7) k-of-n ECDSA validator for Smart Sessions session keys.
/// Smart Sessions only calls `isModuleType` and `validateSignatureWithData`.
/// @dev Smart Sessions stores the config per session and passes it to `validateSignatureWithData`:
/// - `data` = `uint8 threshold ‖ signer (20 bytes) × n`, packed, with `0 < threshold <= n`: a 1-of-1 key is 21 bytes,
///   which Smart Sessions keeps in its config's head slot (`abi.encode(threshold, signers)` took 128 bytes, 4 slots);
/// - `signature` = `threshold` concatenated 65-byte `r ‖ s ‖ v` signatures over the EIP-191 message
///   `toEthSignedMessageHash(hash)`, ordered by strictly increasing signer address.
///
/// Strict ordering rejects duplicate signers, including malleable variants of one signature. Implements the
/// ISessionValidator ABI without inheriting it, so this contract stays Apache-2.0 (the interface file is
/// LGPL-3.0).
// slither-disable-next-line missing-inheritance
contract ECDSASessionValidator {
    uint256 internal constant MODULE_TYPE_STATELESS_VALIDATOR = 7;
    uint256 internal constant SIGNATURE_LENGTH = 65;
    uint256 internal constant SIGNER_LENGTH = 20;
    /// @dev Half the secp256k1 group order.
    uint256 internal constant HALF_ORDER =
        0x7fffffffffffffffffffffffffffffff5d576e7357a4501ddfe92f46681b20a0;

    /// @notice Whether `signature` holds `threshold` valid signatures of distinct `signers` over `hash`.
    /// @param data `uint8 threshold ‖ signer × n`, read in place; any other length is invalid.
    function validateSignatureWithData(bytes32 hash, bytes calldata signature, bytes calldata data)
        external
        view
        returns (bool)
    {
        uint256 length = data.length;
        if (length < 1 + SIGNER_LENGTH || (length - 1) % SIGNER_LENGTH != 0) return false;
        uint256 threshold = uint8(data[0]);
        if (threshold == 0 || threshold > (length - 1) / SIGNER_LENGTH) return false;
        if (signature.length != threshold * SIGNATURE_LENGTH) return false;

        bytes32 digest = ECDSA.toEthSignedMessageHash(hash);
        address previous = address(0);
        for (uint256 i; i < threshold; ++i) {
            bytes calldata single = signature[i * SIGNATURE_LENGTH:(i + 1) * SIGNATURE_LENGTH];
            // Only low-s signatures: each signature has one valid form, so no one can alter its bytes.
            if (uint256(bytes32(single[32:64])) > HALF_ORDER) return false;
            address recovered = ECDSA.tryRecoverCalldata(digest, single);
            // Also rejects a failed recovery (address(0)) for the first signature.
            if (recovered <= previous || !_contains(data, recovered)) return false;
            previous = recovered;
        }
        return true;
    }

    /// @notice Whether the validator is of ERC-7579 module type `moduleTypeId` (only stateless validators, type 7).
    function isModuleType(uint256 moduleTypeId) external pure returns (bool) {
        return moduleTypeId == MODULE_TYPE_STATELESS_VALIDATOR;
    }

    /// @dev Whether `signer` is one of the signers of `data`, whose length `validateSignatureWithData` checked.
    function _contains(bytes calldata data, address signer) private pure returns (bool) {
        uint256 length = data.length;
        for (uint256 i = 1; i < length; i += SIGNER_LENGTH) {
            if (address(bytes20(data[i:i + SIGNER_LENGTH])) == signer) return true;
        }
        return false;
    }
}
