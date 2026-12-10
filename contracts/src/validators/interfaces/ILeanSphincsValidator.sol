// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {ERC4337} from "solady/accounts/ERC4337.sol";

/// @title ILeanSphincsValidator
/// @notice The ABI of `LeanSphincsValidator`, whose runtime is generated (see its NatSpec).
interface ILeanSphincsValidator {
    /// @notice A key was set (installed or rotated), or removed (both halves zero). `seed` and `root` are the key's
    /// halves, 18 bytes each, at the start of their words.
    event PublicKeySet(address indexed account, bytes32 seed, bytes32 root);

    /// @notice A public key must be 36 bytes (`P ‖ root`), its first 32 not all zero.
    error InvalidPublicKey();
    /// @notice `setPublicKey` from an account without a key.
    error NotInitialized(address account);

    /// @notice Installs the validator on the calling account: `data` is the 36-byte public key `P ‖ root`.
    function onInstall(bytes calldata data) external;

    /// @notice Forgets the calling account's key.
    function onUninstall(bytes calldata data) external;

    /// @notice Rotates the calling account's key to the 36-byte `publicKey`.
    function setPublicKey(bytes calldata publicKey) external;

    /// @notice The account's 36-byte key, or no bytes.
    function publicKeyOf(address account) external view returns (bytes memory);

    /// @notice Whether the account has a key.
    function isInitialized(address account) external view returns (bool);

    /// @notice True for module type 1 (validator).
    function isModuleType(uint256 moduleTypeId) external view returns (bool);

    /// @notice 0 when `userOp.signature` is the calling account's leanSPHINCS signature of
    /// `userOpHash ‖ 0x00000000`, else 1.
    function validateUserOp(ERC4337.PackedUserOperation calldata userOp, bytes32 userOpHash)
        external
        view
        returns (uint256);

    /// @notice ERC-1271 for the calling account: `0x1626ba7e` when the owner signed
    /// `replaySafeHash(account, hash) ‖ 0x00000000`, or `hash ‖ 0x00000000` when `sender` is the account, else
    /// `0xffffffff`.
    function isValidSignatureWithSender(address sender, bytes32 hash, bytes calldata signature)
        external
        view
        returns (bytes4);

    /// @notice What the owner signs for an ERC-1271 check of `hash` on `account` (EIP-712), before its 4 zero bytes.
    function replaySafeHash(address account, bytes32 hash) external view returns (bytes32);

    /// @notice Whether `signature` signs the 36-byte message `m0 ‖ m1[0:4]` under the key `P ‖ root`, as
    /// ethereum/lean-sphincs's reference verifier answers: `P` and `root` are 18 bytes at the start of their words and
    /// `m1` 4 bytes at the start of its, the rest zero, or the answer is false.
    function verify(bytes32 P, bytes32 root, bytes32 m0, bytes32 m1, bytes calldata signature)
        external
        view
        returns (bool);
}
