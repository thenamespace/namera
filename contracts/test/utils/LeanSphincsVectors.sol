// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {Test} from "forge-std/Test.sol";

/// @dev The leanSPHINCS test vectors in `test/fixtures/lean-sphincs/vectors.json` (see its README).
abstract contract LeanSphincsVectors is Test {
    string internal constant VECTORS = "test/fixtures/lean-sphincs/vectors.json";
    uint256 internal constant SIGNATURE_LENGTH = 5646;

    /// A call of `verify(P, root, m0, m1, signature)`: a key and a 36-byte message in the reference's words.
    struct Vector {
        bytes32 P;
        bytes32 root;
        bytes32 m0;
        bytes32 m1;
        bytes signature;
    }

    /// ethereum/lean-sphincs's signatures: `accepted` or `rejected`.
    function _vectors(string memory kind) internal view returns (Vector[] memory vectors) {
        string memory json = vm.readFile(VECTORS);
        uint256 count;
        while (vm.keyExistsJson(json, string.concat(".", kind, "[", vm.toString(count), "]"))) {
            ++count;
        }
        vectors = new Vector[](count);
        for (uint256 i; i < count; ++i) {
            string memory item = string.concat(".", kind, "[", vm.toString(i), "]");
            (vectors[i].P, vectors[i].root) =
                _key(vm.parseJsonBytes(json, string.concat(item, ".publicKey")));
            bytes memory message = vm.parseJsonBytes(json, string.concat(item, ".message"));
            vectors[i].m0 = bytes32(message);
            vectors[i].m1 = bytes4(_slice(message, 32, 4));
            vectors[i].signature = vm.parseJsonBytes(json, string.concat(item, ".signature"));
        }
    }

    /// The validator fixtures' 36-byte key.
    function _validatorKey() internal view returns (bytes memory publicKey) {
        publicKey = vm.parseJsonBytes(vm.readFile(VECTORS), ".validator.publicKey");
    }

    /// The validator key's signature of `hash ‖ 0x00000000` named `name`. A test that computes the hash checks it
    /// against the fixture's: when they differ, the fixture is regenerated (see the README).
    function _fixture(string memory name)
        internal
        view
        returns (bytes32 hash, bytes memory signature)
    {
        string memory json = vm.readFile(VECTORS);
        string memory item = string.concat(".validator.signatures.", name);
        hash = vm.parseJsonBytes32(json, string.concat(item, ".hash"));
        signature = vm.parseJsonBytes(json, string.concat(item, ".signature"));
    }

    /// `P ‖ root` as the reference's two words.
    function _key(bytes memory publicKey) internal pure returns (bytes32 P, bytes32 root) {
        P = bytes32(_slice(publicKey, 0, 18));
        root = bytes32(_slice(publicKey, 18, 18));
    }

    function _slice(bytes memory data, uint256 start, uint256 length)
        internal
        pure
        returns (bytes memory out)
    {
        out = new bytes(length);
        for (uint256 i; i < length; ++i) {
            out[i] = data[start + i];
        }
    }
}
