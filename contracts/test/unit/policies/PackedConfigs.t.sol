// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {Test} from "forge-std/Test.sol";

import {AllowPolicy} from "src/policies/AllowPolicy.sol";
import {ApprovalPolicy} from "src/policies/ApprovalPolicy.sol";
import {ArgPolicy} from "src/policies/ArgPolicy.sol";
import {GasPolicy} from "src/policies/GasPolicy.sol";
import {SpendPolicy} from "src/policies/SpendPolicy.sol";
import {IActionPolicy} from "src/policies/interfaces/IPolicy.sol";
import {Conditions} from "src/policies/lib/Conditions.sol";
import {LimitPolicy} from "src/policies/lib/LimitPolicy.sol";
import {PackedPolicyBase} from "src/policies/lib/PackedPolicyBase.sol";

import {PolicyCalls} from "../../utils/PolicyCalls.sol";

/// @dev Each harness exposes what a policy packs of an ABI configuration and what it reads back from storage.
contract ArgHarness is ArgPolicy {
    function packOf(bytes calldata initData) external pure returns (bytes memory) {
        return _pack(initData);
    }

    function stored(bytes32 id, address account) external view returns (bytes memory) {
        return _config(id, account);
    }
}

contract SpendHarness is SpendPolicy {
    function packOf(bytes calldata initData) external pure returns (bytes memory) {
        return _pack(initData);
    }

    function stored(bytes32 id, address account) external view returns (bytes memory) {
        return _config(id, account);
    }
}

contract ApprovalHarness is ApprovalPolicy {
    function packOf(bytes calldata initData) external pure returns (bytes memory) {
        return _pack(initData);
    }

    function stored(bytes32 id, address account) external view returns (bytes memory) {
        return _config(id, account);
    }
}

contract GasHarness is GasPolicy {
    function stored(bytes32 id, address account) external view returns (bytes memory) {
        return _config(id, account);
    }
}

/// @dev A packed form that sets bit 255 of word 0, which the stored form keeps for `CONFIGURED`.
contract MarkedPolicy is PackedPolicyBase, IActionPolicy {
    function checkAction(bytes32, address, address, uint256, bytes calldata)
        external
        pure
        returns (uint256)
    {
        return 0;
    }

    function _supportsKind(bytes4 interfaceId) internal pure override returns (bool) {
        return interfaceId == type(IActionPolicy).interfaceId;
    }

    function _pack(bytes calldata) internal pure override returns (bytes memory) {
        return abi.encode(uint256(1) << 255);
    }

    function _wordCount(uint256) internal pure override returns (uint256) {
        return 1;
    }
}

/// @dev A packed form `_wordCount` doesn't read back whole: `words` words (plus `extra` bytes), counted as `counted`.
contract MiscountedPolicy is PackedPolicyBase, IActionPolicy {
    uint256 internal immutable words;
    uint256 internal immutable extra;
    uint256 internal immutable counted;

    constructor(uint256 words_, uint256 extra_, uint256 counted_) {
        words = words_;
        extra = extra_;
        counted = counted_;
    }

    function checkAction(bytes32, address, address, uint256, bytes calldata)
        external
        pure
        returns (uint256)
    {
        return 0;
    }

    function _supportsKind(bytes4 interfaceId) internal pure override returns (bool) {
        return interfaceId == type(IActionPolicy).interfaceId;
    }

    function _pack(bytes calldata) internal view override returns (bytes memory packed) {
        packed = new bytes(32 * words + extra);
        if (packed.length != 0) packed[packed.length - 1] = 0x01;
    }

    function _wordCount(uint256) internal view override returns (uint256) {
        return counted;
    }
}

/// @notice Policy configurations without a length word (`PackedPolicyBase`): what a policy packs is what its checks
/// read back, for any configuration and after a longer one, and the limits of the layout hold.
contract PackedConfigsTest is Test {
    bytes32 internal constant ID = "config";
    address internal account = makeAddr("account");
    address internal token = makeAddr("token");
    address internal recipient = makeAddr("recipient");

    ArgHarness internal arg = new ArgHarness();
    SpendHarness internal spend = new SpendHarness();
    ApprovalHarness internal approval = new ApprovalHarness();

    // -----------------------------------------------------------------------------------------------------------------
    // Round trips
    // -----------------------------------------------------------------------------------------------------------------

    function _rules(uint256 seed, uint256 count)
        internal
        view
        returns (ArgPolicy.Rule[] memory rules)
    {
        rules = new ArgPolicy.Rule[](count);
        for (uint256 i; i < count; ++i) {
            uint256 word = uint256(keccak256(abi.encode(seed, i)));
            Conditions.Condition condition = Conditions.Condition(word % 8);
            uint256 refCount = condition == Conditions.Condition.Between
                ? 2
                : condition == Conditions.Condition.OneOf ? 1 + (word >> 8) % 3 : 1;
            bytes32[] memory refs = new bytes32[](refCount);
            for (uint256 j; j < refCount; ++j) {
                refs[j] = bytes32(j);
            }
            uint256 offset = (word >> 16) % 4 == 0 ? arg.VALUE() : (word >> 24) % ((1 << 216) - 1);
            rules[i] = ArgPolicy.Rule(condition, offset, refs);
        }
    }

    function _limits(uint256 seed, uint256 count)
        internal
        pure
        returns (SpendPolicy.Limit[] memory limits)
    {
        limits = new SpendPolicy.Limit[](count);
        for (uint256 i; i < count; ++i) {
            uint256 word = uint256(keccak256(abi.encode(seed, i)));
            bool countNative = (word >> 1) % 2 == 0;
            limits[i] = SpendPolicy.Limit(
                address(uint160(word | 1)),
                word >> 160,
                (word >> 8) % (1 << 47),
                word % 2 == 0,
                countNative,
                countNative ? uint8((word >> 2) % 31) : 0
            );
        }
    }

    function _approvals(uint256 seed, uint256 spenderCount, uint256 capCount)
        internal
        pure
        returns (bytes memory)
    {
        address[] memory spenders = new address[](spenderCount);
        ApprovalPolicy.Cap[] memory caps = new ApprovalPolicy.Cap[](capCount);
        for (uint256 i; i < spenderCount; ++i) {
            spenders[i] = address(uint160(uint256(keccak256(abi.encode(seed, "spender", i)))));
        }
        for (uint256 i; i < capCount; ++i) {
            uint256 word = uint256(keccak256(abi.encode(seed, "cap", i)));
            caps[i] = ApprovalPolicy.Cap(address(uint160(word | 1)), word >> 96);
        }
        return abi.encode(spenders, caps);
    }

    /// @dev Encode, store, read back: the words equal what `_pack` made, even over a longer earlier configuration.
    function testFuzz_argRoundTrips(uint256 seed, uint256 count, uint256 earlier) public {
        count = bound(count, 0, 6);
        earlier = bound(earlier, count, 8);
        arg.initializeWithMultiplexer(account, ID, abi.encode(_rules(~seed, earlier)));

        bytes memory initData = abi.encode(_rules(seed, count));
        arg.initializeWithMultiplexer(account, ID, initData);

        assertEq(arg.stored(ID, account), arg.packOf(initData));
    }

    function testFuzz_spendRoundTrips(uint256 seed, uint256 count, uint256 earlier) public {
        count = bound(count, 1, 6);
        earlier = bound(earlier, count, 8);
        spend.initializeWithMultiplexer(account, ID, abi.encode(_limits(~seed, earlier)));

        bytes memory initData = abi.encode(_limits(seed, count));
        spend.initializeWithMultiplexer(account, ID, initData);

        assertEq(spend.stored(ID, account), spend.packOf(initData));
    }

    function testFuzz_approvalRoundTrips(uint256 seed, uint256 spenders, uint256 caps) public {
        spenders = bound(spenders, 0, 5);
        caps = bound(caps, 0, 5);
        approval.initializeWithMultiplexer(account, ID, _approvals(~seed, 6, 6));

        bytes memory initData = _approvals(seed, spenders, caps);
        approval.initializeWithMultiplexer(account, ID, initData);

        assertEq(approval.stored(ID, account), approval.packOf(initData));
    }

    function testFuzz_budgetRoundTrips(uint256 amount, uint256 period) public {
        GasHarness gas = new GasHarness();
        period = bound(period, 0, (1 << 47) - 1);

        gas.initializeWithMultiplexer(account, ID, abi.encode(amount, period));

        // Bit 207 marks a usage key, so the keyed-capable policies' budgets clamp below it.
        uint256 capped = amount > (1 << 207) - 1 ? (1 << 207) - 1 : amount;
        assertEq(gas.stored(ID, account), abi.encode((period << 208) | capped));
    }

    /// @dev A usage key adds one word after the budget, and a later configuration without one reads as one word.
    function testFuzz_keyedBudgetRoundTrips(uint256 amount, uint256 period, bytes32 usageKey)
        public
    {
        GasHarness gas = new GasHarness();
        period = bound(period, 0, (1 << 47) - 1);
        vm.assume(usageKey != bytes32(0));

        gas.initializeWithMultiplexer(account, ID, abi.encode(amount, period, usageKey));

        uint256 capped = amount > (1 << 207) - 1 ? (1 << 207) - 1 : amount;
        assertEq(
            gas.stored(ID, account), abi.encode((period << 208) | (1 << 207) | capped, usageKey)
        );
        gas.initializeWithMultiplexer(account, ID, abi.encode(amount, period));
        assertEq(gas.stored(ID, account), abi.encode((period << 208) | capped));
    }

    /// @dev Only `(amount, period)` and `(amount, period, usageKey)` configure a budget: trailing bytes would otherwise
    /// read as a usage key, and the zero key would put every such session on one shared counter.
    function testFuzz_RevertWhen_aBudgetIsNotTwoOrThreeWords(uint256 length) public {
        GasHarness gas = new GasHarness();
        length = bound(length, 64, 320);
        vm.assume(length != 64 && length != 96);
        bytes memory initData = new bytes(length);
        // A valid budget and a non-zero third word, so only the length is wrong.
        assembly {
            mstore(add(initData, 0x20), 1)
            mstore(add(initData, 0x60), 1)
        }

        vm.expectRevert(abi.encodeWithSelector(LimitPolicy.InvalidLimit.selector, 0));
        gas.initializeWithMultiplexer(account, ID, initData);
    }

    function test_RevertWhen_theUsageKeyIsZero() public {
        GasHarness gas = new GasHarness();

        vm.expectRevert(abi.encodeWithSelector(LimitPolicy.InvalidLimit.selector, 0));
        gas.initializeWithMultiplexer(account, ID, abi.encode(1, 86_400, bytes32(0)));
    }

    // -----------------------------------------------------------------------------------------------------------------
    // Edges
    // -----------------------------------------------------------------------------------------------------------------

    /// @dev An empty configuration is one word, `CONFIGURED`: set, yet without rules or caps. A spend limit list can't
    /// be empty: it would allow every spend.
    function test_emptyConfigs_areSetAndHoldNothing() public {
        AllowPolicy allow = new AllowPolicy();
        allow.initializeWithMultiplexer(account, ID, "");
        arg.initializeWithMultiplexer(account, ID, abi.encode(new ArgPolicy.Rule[](0)));
        approval.initializeWithMultiplexer(account, ID, _approvals(0, 0, 0));

        assertEq(allow.checkAction(ID, account, token, 0, ""), 0);
        assertEq(arg.stored(ID, account).length, 0);
        assertEq(arg.checkAction(ID, account, token, 1, PolicyCalls.transfer(recipient, 1)), 0);
        assertEq(approval.stored(ID, account), abi.encode(uint256(1) << 128));
        assertEq(approval.checkAction(ID, account, token, 0, PolicyCalls.approve(recipient, 0)), 1);
    }

    function test_emptySpendLimits_revert() public {
        bytes memory empty = abi.encode(new SpendPolicy.Limit[](0));
        vm.expectRevert(abi.encodeWithSelector(LimitPolicy.InvalidLimit.selector, 0));
        spend.initializeWithMultiplexer(account, ID, empty);
    }

    /// @dev Re-initialising with fewer rules leaves the earlier rules' words in storage, where no check reads them.
    function test_aShorterReinit_dropsTheEarlierRules() public {
        bytes32[] memory recipientRef = new bytes32[](1);
        recipientRef[0] = bytes32(uint256(uint160(recipient)));
        bytes32[] memory cap = new bytes32[](1);
        cap[0] = bytes32(uint256(5));
        ArgPolicy.Rule[] memory both = new ArgPolicy.Rule[](2);
        both[0] = ArgPolicy.Rule(Conditions.Condition.Eq, 0, recipientRef);
        both[1] = ArgPolicy.Rule(Conditions.Condition.Lte, 32, cap);
        arg.initializeWithMultiplexer(account, ID, abi.encode(both));
        assertEq(arg.checkAction(ID, account, token, 0, PolicyCalls.transfer(recipient, 6)), 1);

        ArgPolicy.Rule[] memory first = new ArgPolicy.Rule[](1);
        first[0] = both[0];
        arg.initializeWithMultiplexer(account, ID, abi.encode(first));

        assertEq(arg.checkAction(ID, account, token, 0, PolicyCalls.transfer(recipient, 6)), 0);
        assertEq(arg.checkAction(ID, account, token, 0, PolicyCalls.transfer(token, 1)), 1);
    }

    /// @dev Spend keeps its number of limits in 15 bits of the first limit's head.
    function test_spendTakesAtMost32767Limits() public {
        vm.expectRevert(abi.encodeWithSelector(LimitPolicy.InvalidLimit.selector, 32_767));
        spend.initializeWithMultiplexer(account, ID, abi.encode(new SpendPolicy.Limit[](32_768)));
    }

    /// @dev Arg keeps its word count in 16 bits of the first rule's head.
    function test_argTakesAtMost65535Words() public {
        bytes32[] memory many = new bytes32[](65_534);
        for (uint256 i; i < many.length; ++i) {
            many[i] = bytes32(i);
        }
        bytes32[] memory one = new bytes32[](1);
        ArgPolicy.Rule[] memory rules = new ArgPolicy.Rule[](2);
        rules[0] = ArgPolicy.Rule(Conditions.Condition.OneOf, 0, many);
        rules[1] = ArgPolicy.Rule(Conditions.Condition.Eq, 0, one);

        vm.expectRevert(abi.encodeWithSelector(ArgPolicy.InvalidRule.selector, 1));
        arg.packOf(abi.encode(rules));

        assertEq(arg.packOf(abi.encode(_slice(rules, 1))).length, 32 * 65_535);
    }

    function test_RevertWhen_aPackedConfigSetsBit255() public {
        MarkedPolicy marked = new MarkedPolicy();

        vm.expectRevert(PackedPolicyBase.InvalidPackedConfig.selector);
        marked.initializeWithMultiplexer(account, ID, "");
    }

    /// @dev A stored configuration has no length word, so `_wordCount` alone says how much a check reads: a packed form
    /// it doesn't read back whole (more words, fewer words, or a partial word) would read an earlier configuration's
    /// words or drop bytes.
    function test_RevertWhen_thePackedFormDisagreesWithItsWordCount() public {
        uint256[3][4] memory cases =
            [[uint256(2), 0, 1], [uint256(2), 0, 3], [uint256(1), 1, 1], [uint256(0), 0, 1]];
        for (uint256 i; i < cases.length; ++i) {
            MiscountedPolicy policy = new MiscountedPolicy(cases[i][0], cases[i][1], cases[i][2]);
            vm.expectRevert(PackedPolicyBase.InvalidPackedConfig.selector);
            policy.initializeWithMultiplexer(account, ID, "");
        }
        // A packed form its word count reads back whole is stored.
        new MiscountedPolicy(2, 0, 2).initializeWithMultiplexer(account, ID, "");
    }

    function _slice(ArgPolicy.Rule[] memory rules, uint256 length)
        internal
        pure
        returns (ArgPolicy.Rule[] memory out)
    {
        out = new ArgPolicy.Rule[](length);
        for (uint256 i; i < length; ++i) {
            out[i] = rules[i];
        }
    }
}
