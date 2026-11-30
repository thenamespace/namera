// SPDX-License-Identifier: Apache-2.0
// Derived from erc7579/smartsessions@f5aaf86 (MIT; Rhinestone): EnumerableSet4337 and AssociatedArrayLib, themselves
// forked from OpenZeppelin's EnumerableSet (MIT). Modified by Namera; see NOTICE.md.
pragma solidity 0.8.38;

/// @notice Enumerable sets kept per account in ERC-7562 associated storage.
/// @dev Each set stores, per account, an array at `keccak256(account ‖ set.slot)`. Every slot is derived from the
/// account, so validation-time reads are allowed by ERC-7562 as long as a set holds at most 127 values.
/// - A `Bytes32Set` keeps the length at that slot, element `i` at `slot + 1 + i`, and a position map
///   `value => account => index + 1`.
/// - An `AddressSet` (Namera: the policy lists) keeps no position map: element 0 shares the slot with the length
///   (bits 160..167), element `i > 0` sits at `slot + i`, and membership is a scan of at most 127 values. A short
///   list is cheaper to keep and to read this way: one slot per value, none per position.
library EnumerableSet {
    struct Set {
        // The base slot only: the array lives at `keccak256(account ‖ this slot)`.
        uint256 _array;
        mapping(bytes32 value => mapping(address account => uint256)) _positions;
    }

    struct Bytes32Set {
        Set _inner;
    }

    struct AddressSet {
        // The base slot only: the array lives at `keccak256(account ‖ this slot)`.
        uint256 _array;
    }

    error AssociatedArray_OutOfBounds(uint256 index);

    /// @dev Values per set: element 126 of an `AddressSet` and element 127 of a `Bytes32Set` are the last ERC-7562
    /// associates with the account (`slot + 128`).
    uint256 private constant MAX_VALUES = 127;
    /// @dev An `AddressSet`'s length sits above element 0 in the array's first slot.
    uint256 private constant LENGTH_SHIFT = 160;
    uint256 private constant ADDRESS_MASK = type(uint160).max;
    uint256 private constant NOT_FOUND = type(uint256).max;

    /// @dev Returns true if `value` was added (not already present).
    function add(Bytes32Set storage set, address account, bytes32 value) internal returns (bool) {
        return _add(set._inner, account, value);
    }

    /// @dev Returns true if `value` was removed (was present). Does not preserve order.
    function remove(Bytes32Set storage set, address account, bytes32 value)
        internal
        returns (bool)
    {
        return _remove(set._inner, account, value);
    }

    /// @dev Empties `account`'s set.
    function removeAll(Bytes32Set storage set, address account) internal {
        _removeAll(set._inner, account);
    }

    function contains(Bytes32Set storage set, address account, bytes32 value)
        internal
        view
        returns (bool)
    {
        return set._inner._positions[value][account] != 0;
    }

    function length(Bytes32Set storage set, address account) internal view returns (uint256) {
        return _length(set._inner, account);
    }

    /// @dev The value at `index` of `account`'s array; reverts past its end.
    function valueAt(Bytes32Set storage set, address account, uint256 index)
        internal
        view
        returns (bytes32)
    {
        return _valueAt(set._inner, account, index);
    }

    function values(Bytes32Set storage set, address account)
        internal
        view
        returns (bytes32[] memory)
    {
        return _values(set._inner, account);
    }

    /// @dev Returns true if `value` was added (not already present).
    function add(AddressSet storage set, address account, address value) internal returns (bool) {
        uint256 slot = _addressSlot(set, account);
        uint256 head = _load(slot);
        uint256 n = head >> LENGTH_SHIFT;
        if (_indexOf(slot, head, value) != NOT_FOUND) return false;
        // Namera: element `n` sits at `slot + n`, which ERC-7562 associates with the account up to `slot + 128`.
        if (n >= MAX_VALUES) revert AssociatedArray_OutOfBounds(n);
        if (n == 0) {
            _store(slot, uint256(uint160(value)) | (1 << LENGTH_SHIFT));
        } else {
            _store(slot + n, uint256(uint160(value)));
            _store(slot, (head & ADDRESS_MASK) | ((n + 1) << LENGTH_SHIFT));
        }
        return true;
    }

    /// @dev Returns true if `value` was removed (was present). Swap-and-pop: the last value moves into its place.
    function remove(AddressSet storage set, address account, address value)
        internal
        returns (bool)
    {
        uint256 slot = _addressSlot(set, account);
        uint256 head = _load(slot);
        uint256 index = _indexOf(slot, head, value);
        if (index == NOT_FOUND) return false;

        uint256 last = (head >> LENGTH_SHIFT) - 1;
        if (last == 0) {
            _store(slot, 0);
            return true;
        }
        uint256 lastValue = _load(slot + last);
        _store(slot + last, 0);
        if (index == 0) head = lastValue;
        else if (index != last) _store(slot + index, lastValue);
        _store(slot, (head & ADDRESS_MASK) | (last << LENGTH_SHIFT));
        return true;
    }

    /// @dev Empties `account`'s set.
    function removeAll(AddressSet storage set, address account) internal {
        uint256 slot = _addressSlot(set, account);
        uint256 n = _load(slot) >> LENGTH_SHIFT;
        for (uint256 i = 1; i < n; ++i) {
            _store(slot + i, 0);
        }
        _store(slot, 0);
    }

    function contains(AddressSet storage set, address account, address value)
        internal
        view
        returns (bool)
    {
        uint256 slot = _addressSlot(set, account);
        return _indexOf(slot, _load(slot), value) != NOT_FOUND;
    }

    function length(AddressSet storage set, address account) internal view returns (uint256) {
        return _load(_addressSlot(set, account)) >> LENGTH_SHIFT;
    }

    function values(AddressSet storage set, address account)
        internal
        view
        returns (address[] memory result)
    {
        uint256 slot = _addressSlot(set, account);
        uint256 head = _load(slot);
        uint256 n = head >> LENGTH_SHIFT;
        result = new address[](n);
        for (uint256 i; i < n; ++i) {
            result[i] = _addressAt(slot, head, i);
        }
    }

    /// @dev The slot of `account`'s `AddressSet` array: element 0 and the length; element `i` is at `slot + i`.
    function _addressSlot(AddressSet storage set, address account)
        private
        pure
        returns (uint256 slot)
    {
        assembly ("memory-safe") {
            mstore(0x00, account)
            mstore(0x20, set.slot)
            slot := keccak256(0x00, 0x40)
        }
    }

    /// @dev Element `index` of the `AddressSet` array at `slot`, whose first slot is `head`.
    function _addressAt(uint256 slot, uint256 head, uint256 index) private view returns (address) {
        // Elements are stored from addresses, and the length sits above element 0's.
        // forge-lint: disable-next-line(unsafe-typecast)
        return address(uint160(index == 0 ? head : _load(slot + index)));
    }

    /// @dev The index of `value` in the `AddressSet` array at `slot`, or `NOT_FOUND`.
    function _indexOf(uint256 slot, uint256 head, address value) private view returns (uint256) {
        uint256 n = head >> LENGTH_SHIFT;
        for (uint256 i; i < n; ++i) {
            if (_addressAt(slot, head, i) == value) return i;
        }
        return NOT_FOUND;
    }

    function _load(uint256 slot) private view returns (uint256 word) {
        assembly ("memory-safe") {
            word := sload(slot)
        }
    }

    function _store(uint256 slot, uint256 word) private {
        assembly ("memory-safe") {
            sstore(slot, word)
        }
    }

    /// @dev The slot of `account`'s array (its length; element `i` is at `slot + 1 + i`).
    function _arraySlot(Set storage set, address account) private pure returns (uint256 slot) {
        assembly ("memory-safe") {
            mstore(0x00, account)
            mstore(0x20, set.slot)
            slot := keccak256(0x00, 0x40)
        }
    }

    function _length(Set storage set, address account) private view returns (uint256 n) {
        uint256 slot = _arraySlot(set, account);
        assembly ("memory-safe") {
            n := sload(slot)
        }
    }

    function _valueAt(Set storage set, address account, uint256 index)
        private
        view
        returns (bytes32 value)
    {
        uint256 slot = _arraySlot(set, account);
        assembly ("memory-safe") {
            if iszero(lt(index, sload(slot))) {
                mstore(0x00, 0x8277484f) // `AssociatedArray_OutOfBounds(uint256)`.
                mstore(0x20, index)
                revert(0x1c, 0x24)
            }
            value := sload(add(slot, add(index, 1)))
        }
    }

    function _values(Set storage set, address account)
        private
        view
        returns (bytes32[] memory result)
    {
        uint256 slot = _arraySlot(set, account);
        uint256 n;
        assembly ("memory-safe") {
            n := sload(slot)
        }
        result = new bytes32[](n);
        for (uint256 i; i < n; ++i) {
            bytes32 value;
            assembly ("memory-safe") {
                value := sload(add(slot, add(i, 1)))
            }
            result[i] = value;
        }
    }

    function _add(Set storage set, address account, bytes32 value) private returns (bool) {
        if (set._positions[value][account] != 0) return false;
        uint256 slot = _arraySlot(set, account);
        uint256 n;
        assembly ("memory-safe") {
            n := sload(slot)
        }
        // Namera: element `n` sits at `slot + 1 + n`, which ERC-7562 associates with the account up to `slot + 128`.
        if (n >= MAX_VALUES) revert AssociatedArray_OutOfBounds(n);
        assembly ("memory-safe") {
            sstore(add(slot, add(n, 1)), value)
            sstore(slot, add(n, 1))
        }
        set._positions[value][account] = n + 1;
        return true;
    }

    /// @dev Swap-and-pop: the last element moves into the removed element's place.
    function _remove(Set storage set, address account, bytes32 value) private returns (bool) {
        uint256 position = set._positions[value][account];
        if (position == 0) return false;

        uint256 slot = _arraySlot(set, account);
        uint256 n;
        assembly ("memory-safe") {
            n := sload(slot)
        }
        // Element with 1-based position `p` is stored at `slot + p`.
        if (position != n) {
            bytes32 last;
            assembly ("memory-safe") {
                last := sload(add(slot, n))
                sstore(add(slot, position), last)
            }
            set._positions[last][account] = position;
        }
        assembly ("memory-safe") {
            sstore(add(slot, n), 0)
            sstore(slot, sub(n, 1))
        }
        delete set._positions[value][account];
        return true;
    }

    function _removeAll(Set storage set, address account) private {
        uint256 slot = _arraySlot(set, account);
        uint256 n;
        assembly ("memory-safe") {
            n := sload(slot)
        }
        for (uint256 i = 1; i <= n; ++i) {
            bytes32 value;
            assembly ("memory-safe") {
                value := sload(add(slot, i))
                sstore(add(slot, i), 0)
            }
            delete set._positions[value][account];
        }
        assembly ("memory-safe") {
            sstore(slot, 0)
        }
    }
}
