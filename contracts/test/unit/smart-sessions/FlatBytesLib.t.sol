// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {Test} from "forge-std/Test.sol";

import {FlatBytesLib} from "src/smart-sessions/lib/FlatBytesLib.sol";

contract FlatBytesHarness {
    using FlatBytesLib for FlatBytesLib.Bytes;

    FlatBytesLib.Bytes internal stored;
    uint256 public neighbour = type(uint256).max;

    function store(bytes memory data) external {
        stored.store(data);
    }

    function load() external view returns (bytes memory) {
        return stored.load();
    }

    function clear() external {
        stored.clear();
    }

    /// @dev The 32 bytes of memory right after the loaded array, where `load` may have written up to 31.
    function loadAndPastTheEnd() external view returns (bytes memory data, bytes32 past) {
        data = stored.load();
        assembly ("memory-safe") {
            past := mload(add(add(data, 0x20), mload(data)))
        }
    }

    function setFlag(bool flag) external {
        stored.flag = flag;
    }

    function flag() external view returns (bool) {
        return stored.flag;
    }
}

contract FlatBytesLibTest is Test {
    FlatBytesHarness internal harness;

    function setUp() public {
        harness = new FlatBytesHarness();
    }

    /// @dev `stored` is the harness's first variable: its head slot is slot 0, `data[i]` slot `1 + i`.
    uint256 internal constant HEAD_SLOT = 0;

    function testFuzz_roundTrip(bytes memory data) public {
        vm.assume(data.length <= FlatBytesLib.MAX_LENGTH);

        harness.store(data);

        assertEq(harness.load(), data);
    }

    /// @dev A shorter value stored after a longer one was cleared reads back without the longer one's bytes.
    function testFuzz_roundTripAfterALongerValue(bytes memory data, uint256 longer) public {
        vm.assume(data.length < FlatBytesLib.MAX_LENGTH);
        longer = bound(longer, data.length + 1, FlatBytesLib.MAX_LENGTH);
        harness.store(_filled(longer));
        harness.clear();

        harness.store(data);

        assertEq(harness.load(), data);
    }

    function test_emptyValue_isTheHeadSlotOnly() public {
        harness.store("");

        assertEq(harness.load(), "");
        assertEq(vm.load(address(harness), bytes32(HEAD_SLOT)), bytes32(0));
    }

    /// @dev The head slot holds the length, the flag and 27 bytes: a 27-byte value (a 1-of-1 ECDSA key) is one slot,
    /// 28 bytes spill one byte into the next.
    function test_upTo27Bytes_takeOneSlot_28TakeTwo() public {
        harness.store(_filled(27));
        assertEq(harness.load(), _filled(27));
        assertEq(vm.load(address(harness), bytes32(HEAD_SLOT + 1)), bytes32(0));
        harness.clear();

        harness.store(_filled(28));

        assertEq(harness.load(), _filled(28));
        assertEq(vm.load(address(harness), bytes32(HEAD_SLOT + 1)), bytes32(uint256(28) << 248));
    }

    /// @dev The flag is its owner's (SmartSession's paymaster permit): storing and clearing the value keep it.
    function test_storeAndClear_keepTheFlag() public {
        harness.setFlag(true);

        harness.store(_filled(100));
        assertTrue(harness.flag());
        assertEq(harness.load(), _filled(100));
        harness.clear();

        assertTrue(harness.flag());
        assertEq(harness.load().length, 0);
    }

    /// @dev `load` writes the head word and the last tail word whole, up to 31 bytes past the array and the free memory
    /// pointer: those bytes must be zeros, which only `store`'s masking guarantees.
    function testFuzz_load_writesOnlyZerosPastTheArray(bytes memory data) public {
        vm.assume(data.length <= 200);
        harness.store(data);

        (bytes memory loaded, bytes32 past) = harness.loadAndPastTheEnd();

        assertEq(loaded, data);
        assertEq(past, bytes32(0));
    }

    function test_RevertWhen_dataExceedsCapacity() public {
        bytes memory data = new bytes(FlatBytesLib.MAX_LENGTH + 1);

        vm.expectRevert(abi.encodeWithSelector(FlatBytesLib.DataTooLong.selector, data.length));
        harness.store(data);
    }

    /// @dev Writing `length / 32 + 1` slots would go one past the struct for whole-word lengths.
    function test_fullCapacity_leavesTheNextStorageIntact() public {
        bytes memory data = _filled(FlatBytesLib.MAX_LENGTH);

        harness.store(data);

        assertEq(harness.load(), data);
        assertEq(harness.neighbour(), type(uint256).max);
    }

    function test_clear_emptiesTheValueAndLeavesTheNextStorageIntact() public {
        harness.store(_filled(FlatBytesLib.MAX_LENGTH));

        harness.clear();

        assertEq(harness.load().length, 0);
        assertEq(harness.neighbour(), type(uint256).max);
        for (uint256 i; i <= FlatBytesLib.MAX_SLOTS; ++i) {
            assertEq(vm.load(address(harness), bytes32(HEAD_SLOT + i)), bytes32(0));
        }
    }

    function _filled(uint256 length) internal pure returns (bytes memory data) {
        data = new bytes(length);
        for (uint256 i; i < length; ++i) {
            data[i] = bytes1(uint8(i % 255) + 1);
        }
    }
}
