// SPDX-License-Identifier: Apache-2.0
// Derived from rhinestonewtf/flatbytes@bb0859e (MIT; Rhinestone). Modified by Namera; see NOTICE.md.
pragma solidity 0.8.38;

/// @notice Stores `bytes` in consecutive storage slots after a head slot, so validation-time reads stay
/// within ERC-7562 associated storage (Solidity's and Solady's bytes storage use `keccak256(slot)`).
/// @dev The head slot packs the length (4 bytes), a flag its owner keeps there (SmartSession's paymaster permit) and the
/// first 27 bytes, so a value of at most 27 bytes (a 1-of-1 ECDSA session key) is one slot; the rest follows in whole
/// words. Holds up to 2,304 bytes: 16 passkeys (96 + 128 × n bytes) or 115 ECDSA signers (1 + 20 × n). The data ends
/// at most 73 slots past the head, inside ERC-7562's 128. `store` expects cleared storage: SmartSession only stores a
/// validator config when none is set, and `clear`s it on removal. Neither touches the flag.
library FlatBytesLib {
    // Declared before `Bytes`, whose array length it sets: the compiler requires that order.
    uint256 internal constant MAX_SLOTS = 72;
    uint256 internal constant MAX_LENGTH = MAX_SLOTS * 32;
    /// @dev The bytes held in the head slot, beside the length and the flag.
    uint256 internal constant HEAD_LENGTH = 27;

    // `store` and `clear` write `totalLength` and `head` as fields, never the slot whole: a whole-slot write (in
    // assembly, say) would clear or keep a stale `flag`, SmartSession's paymaster permit
    // (`FlatBytesLib.t.sol` pins it).
    struct Bytes {
        uint32 totalLength;
        bool flag;
        bytes27 head;
        bytes32[MAX_SLOTS] data;
    }

    error DataTooLong(uint256 length);

    /// @dev Stores `data` in cleared storage; reverts past `MAX_LENGTH` bytes.
    function store(Bytes storage self, bytes memory data) internal {
        uint256 length = data.length;
        if (length > MAX_LENGTH) revert DataTooLong(length);

        bytes32 first;
        assembly ("memory-safe") {
            first := mload(add(data, 0x20))
        }
        // Zero the bytes past `length`, so `load` reads them back as the zeros of a fresh array.
        if (length < HEAD_LENGTH) first &= ~bytes32(type(uint256).max >> (length * 8));
        // `length` is at most `MAX_LENGTH`.
        // forge-lint: disable-next-line(unsafe-typecast)
        self.totalLength = uint32(length);
        // The head slot holds the first 27 bytes; the rest of the word goes to the tail.
        // forge-lint: disable-next-line(unsafe-typecast)
        self.head = bytes27(first);

        uint256 slots = _tailSlots(length);
        for (uint256 i; i < slots; ++i) {
            bytes32 word;
            assembly ("memory-safe") {
                word := mload(add(add(data, add(0x20, HEAD_LENGTH)), shl(5, i)))
            }
            uint256 used = length - HEAD_LENGTH - i * 32;
            if (used < 32) word &= ~bytes32(type(uint256).max >> (used * 8));
            self.data[i] = word;
        }
    }

    /// @dev Zeroes the slots `store` wrote, the length and the head bytes; the flag stays.
    function clear(Bytes storage self) internal {
        uint256 slots = _tailSlots(self.totalLength);
        for (uint256 i; i < slots; ++i) {
            delete self.data[i];
        }
        self.totalLength = 0;
        self.head = 0;
    }

    /// @dev Reads back what `store` wrote.
    function load(Bytes storage self) internal view returns (bytes memory data) {
        uint256 length = self.totalLength;
        bytes27 head = self.head;
        data = new bytes(length);
        uint256 slots = _tailSlots(length);
        // The head and the last word may run up to 31 bytes past `length`: `store` zeroed those bytes, and writing
        // zeros past the free memory pointer is allowed.
        assembly ("memory-safe") {
            mstore(add(data, 0x20), head)
        }
        for (uint256 i; i < slots; ++i) {
            bytes32 word = self.data[i];
            assembly ("memory-safe") {
                mstore(add(add(data, add(0x20, HEAD_LENGTH)), shl(5, i)), word)
            }
        }
    }

    /// @dev The words after the head slot a value of `length` bytes takes.
    function _tailSlots(uint256 length) private pure returns (uint256) {
        return length > HEAD_LENGTH ? (length - HEAD_LENGTH + 31) / 32 : 0;
    }
}
