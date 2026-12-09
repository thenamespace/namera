// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {Test} from "forge-std/Test.sol";
import {ERC4337} from "solady/accounts/ERC4337.sol";

import {GasPolicy} from "src/policies/GasPolicy.sol";
import {RateLimitPolicy} from "src/policies/RateLimitPolicy.sol";
import {SpendPolicy} from "src/policies/SpendPolicy.sol";
import {ValuePolicy} from "src/policies/ValuePolicy.sol";
import {UserOpCalls} from "src/policies/lib/UserOpCalls.sol";

import {PolicyCalls} from "../../utils/PolicyCalls.sol";

abstract contract LimitPolicyTest is Test {
    address internal account = makeAddr("account");
    address internal token = makeAddr("token");
    address internal recipient = makeAddr("recipient");
    bytes32 internal constant ID = keccak256("config");
    uint256 internal constant DAY = 1 days;
    uint256 internal constant T = 20_000 * DAY + 100; // inside day 20 000

    function _op(bytes memory callData) internal view returns (ERC4337.PackedUserOperation memory) {
        return PolicyCalls.op(account, callData);
    }

    function _transferAt(uint256 amount, uint256 t)
        internal
        view
        returns (ERC4337.PackedUserOperation memory)
    {
        return _op(
            PolicyCalls.withTime(
                PolicyCalls.single(token, 0, PolicyCalls.transfer(recipient, amount)), t
            )
        );
    }

    function _bounds(uint256 period, uint256 t) internal pure returns (uint256) {
        uint256 start = (t / period) * period;
        return (start << 208) | ((start + period - 1) << 160);
    }
}

contract SpendPolicyTest is LimitPolicyTest {
    SpendPolicy internal policy = new SpendPolicy();

    function _limit(uint256 amount, uint256 period, bool countApprovals)
        internal
        view
        returns (SpendPolicy.Limit[] memory limits)
    {
        limits = new SpendPolicy.Limit[](1);
        limits[0] = SpendPolicy.Limit(token, amount, period, countApprovals, false, 0);
    }

    function _configure(SpendPolicy.Limit[] memory limits) internal {
        policy.initializeWithMultiplexer(account, ID, abi.encode(limits));
    }

    function test_spendsUpToTheBudgetWithinAPeriodAndBoundsTheOperationToIt() public {
        _configure(_limit(100, DAY, true));
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(60, T)), _bounds(DAY, T));
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(40, T + 1000)), _bounds(DAY, T));
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(1, T + 2000)), 1);
    }

    function test_startsAFreshBudgetExactlyAtThePeriodBoundary() public {
        _configure(_limit(100, DAY, true));
        uint256 lastSecond = (T / DAY + 1) * DAY - 1;
        policy.checkUserOpPolicy(ID, _transferAt(100, lastSecond));
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(1, lastSecond)), 1);
        assertEq(
            policy.checkUserOpPolicy(ID, _transferAt(100, lastSecond + 1)),
            _bounds(DAY, lastSecond + 1)
        );
    }

    function test_aLifetimeBudgetNeverResetsAndNeedsNoTime() public {
        _configure(_limit(100, 0, true));
        bytes memory transfer100 =
            PolicyCalls.single(token, 0, PolicyCalls.transfer(recipient, 100));
        assertEq(policy.checkUserOpPolicy(ID, _op(transfer100)), 0);
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(1, T + 365 days)), 1);
    }

    function test_aPeriodicSpendWithoutTheStatedTimeFails() public {
        _configure(_limit(100, DAY, true));
        assertEq(
            policy.checkUserOpPolicy(
                ID, _op(PolicyCalls.single(token, 0, PolicyCalls.transfer(recipient, 1)))
            ),
            1
        );
    }

    function test_callsThatSpendNothingNeedNoTimeAndGetNoBounds() public {
        _configure(_limit(100, DAY, true));
        assertEq(
            policy.checkUserOpPolicy(ID, _op(PolicyCalls.single(makeAddr("other"), 1 ether, ""))), 0
        );
    }

    function test_countsEveryCallOfABatchAndApprovalsUnlessAnApprovalPolicyGovernsThem() public {
        UserOpCalls.Call[] memory calls = new UserOpCalls.Call[](3);
        calls[0] = UserOpCalls.Call(token, 0, PolicyCalls.transfer(recipient, 30));
        calls[1] =
            UserOpCalls.Call(token, 0, abi.encodeWithSelector(0x23b872dd, account, recipient, 30));
        calls[2] = UserOpCalls.Call(token, 0, PolicyCalls.approve(recipient, 50));
        ERC4337.PackedUserOperation memory op =
            _op(PolicyCalls.withTime(PolicyCalls.batch(calls), T));

        _configure(_limit(100, DAY, true));
        assertEq(policy.checkUserOpPolicy(ID, op), 1);

        _configure(_limit(60, DAY, false));
        assertEq(policy.checkUserOpPolicy(ID, op), _bounds(DAY, T));
    }

    function test_reEnablingKeepsUsageAndANewScheduleStartsFresh() public {
        _configure(_limit(100, DAY, true));
        policy.checkUserOpPolicy(ID, _transferAt(100, T));

        _configure(_limit(100, DAY, true));
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(1, T)), 1);
        _configure(_limit(150, DAY, true));
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(50, T)), _bounds(DAY, T));

        _configure(_limit(100, 7 days, true));
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(100, T)), _bounds(7 days, T));
    }

    function test_everyLimitOfATokenMustHaveRoomAndTheBoundsIntersect() public {
        SpendPolicy.Limit[] memory limits = new SpendPolicy.Limit[](2);
        limits[0] = SpendPolicy.Limit(token, 100, DAY, true, false, 0);
        limits[1] = SpendPolicy.Limit(token, 150, 7 days, true, false, 0);
        _configure(limits);
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(100, T)), _bounds(DAY, T));
        uint256 nextDay = (T / DAY + 1) * DAY;
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(60, nextDay)), 1);
    }

    function test_usageReportsTheLatestPeriodsCharge() public {
        _configure(_limit(100, DAY, true));
        bytes32 tag = bytes32(uint256(uint160(token)));
        policy.checkUserOpPolicy(ID, _transferAt(60, T));
        assertEq(policy.usage(ID, address(this), account, tag, DAY, T), 60);

        policy.checkUserOpPolicy(ID, _transferAt(1, T + DAY));
        assertEq(policy.usage(ID, address(this), account, tag, DAY, T + DAY), 1);
        assertEq(policy.usage(ID, address(this), account, tag, DAY, T + 2 * DAY), 0);
        // Only the latest period is kept.
        assertEq(policy.usage(ID, address(this), account, tag, DAY, T), 0);
        // Another multiplexer's or another account's counters are separate.
        assertEq(policy.usage(ID, makeAddr("other"), account, tag, DAY, T + DAY), 0);
        assertEq(policy.usage(ID, address(this), recipient, tag, DAY, T + DAY), 0);
    }

    /// @dev Once a later period is charged, the EntryPoint's time is past an earlier one, so a charge for it fails.
    function test_aChargeForAnEarlierPeriodFails() public {
        _configure(_limit(100, DAY, true));
        policy.checkUserOpPolicy(ID, _transferAt(1, T + DAY));
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(1, T)), 1);
    }

    /// @dev A counter holds 208 bits of usage beside its period, so usage reaching 2^208 fails, even within the budget.
    function test_usageCannotReach2To208() public {
        _configure(_limit(type(uint256).max, 0, true));
        assertEq(policy.checkUserOpPolicy(ID, _transferAt((1 << 208) - 1, T)), 0);
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(1, T)), 1);
    }

    /// @dev Regression (internal review, leads): a one-second period at time 0 would have no time bounds (0 reads as
    /// always valid), so it fails; at any later time it is bounded to its second.
    function test_aOneSecondPeriodAtTimeZeroFails() public {
        _configure(_limit(100, 1, true));
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(1, 0)), 1);
        assertEq(policy.checkUserOpPolicy(ID, _transferAt(1, 1)), _bounds(1, 1));
    }

    function test_aTruncatedTransferCountsAsUnlimited() public {
        _configure(_limit(type(uint256).max - 1, 0, true));
        bytes memory truncated = abi.encodeWithSelector(0xa9059cbb, recipient);
        assertEq(policy.checkUserOpPolicy(ID, _op(PolicyCalls.single(token, 0, truncated))), 1);
    }

    function testFuzz_spendsInOnePeriodNeverExceedTheBudget(
        uint256 budget,
        uint256[8] memory amounts
    ) public {
        budget = bound(budget, 1, 1e30);
        _configure(_limit(budget, DAY, true));
        uint256 allowed;
        for (uint256 i; i < amounts.length; ++i) {
            uint256 amount = bound(amounts[i], 1, budget);
            if (policy.checkUserOpPolicy(ID, _transferAt(amount, T + i)) != 1) allowed += amount;
        }
        assertLe(allowed, budget);
    }
}

contract ValuePolicyTest is LimitPolicyTest {
    ValuePolicy internal policy = new ValuePolicy();

    function test_sumsValueAcrossTheBatchPerPeriod() public {
        policy.initializeWithMultiplexer(account, ID, abi.encode(uint256(1 ether), DAY));
        UserOpCalls.Call[] memory calls = new UserOpCalls.Call[](2);
        calls[0] = UserOpCalls.Call(recipient, 0.6 ether, "");
        calls[1] = UserOpCalls.Call(recipient, 0.4 ether, "");
        assertEq(
            policy.checkUserOpPolicy(ID, _op(PolicyCalls.withTime(PolicyCalls.batch(calls), T))),
            _bounds(DAY, T)
        );
        ERC4337.PackedUserOperation memory more =
            _op(PolicyCalls.withTime(PolicyCalls.single(recipient, 1, ""), T));
        assertEq(policy.checkUserOpPolicy(ID, more), 1);
        more = _op(PolicyCalls.withTime(PolicyCalls.single(recipient, 1 ether, ""), T + DAY));
        assertEq(policy.checkUserOpPolicy(ID, more), _bounds(DAY, T + DAY));
    }
}

contract RateLimitPolicyTest is LimitPolicyTest {
    RateLimitPolicy internal policy = new RateLimitPolicy();

    function test_countsOperationsPerPeriod() public {
        policy.initializeWithMultiplexer(account, ID, abi.encode(uint256(2), uint256(1 hours)));
        ERC4337.PackedUserOperation memory op =
            _op(PolicyCalls.withTime(PolicyCalls.single(recipient, 0, ""), T));
        assertEq(policy.checkUserOpPolicy(ID, op), _bounds(1 hours, T));
        assertEq(policy.checkUserOpPolicy(ID, op), _bounds(1 hours, T));
        assertEq(policy.checkUserOpPolicy(ID, op), 1);
        op = _op(PolicyCalls.withTime(PolicyCalls.single(recipient, 0, ""), T + 1 hours));
        assertEq(policy.checkUserOpPolicy(ID, op), _bounds(1 hours, T + 1 hours));
    }

    function test_usageCountsOperationsUnderThePolicysTag() public {
        policy.initializeWithMultiplexer(account, ID, abi.encode(uint256(2), uint256(1 hours)));
        policy.checkUserOpPolicy(
            ID, _op(PolicyCalls.withTime(PolicyCalls.single(recipient, 0, ""), T))
        );

        assertEq(
            policy.usage(ID, address(this), account, keccak256("namera.rate-limit"), 1 hours, T), 1
        );
    }

    function test_periodicCountingNeedsTheStatedTime() public {
        policy.initializeWithMultiplexer(account, ID, abi.encode(uint256(2), uint256(1 hours)));
        assertEq(policy.checkUserOpPolicy(ID, _op(PolicyCalls.single(recipient, 0, ""))), 1);
    }
}

contract GasPolicyTest is LimitPolicyTest {
    GasPolicy internal policy = new GasPolicy();

    function test_countsTheWorstCaseCostIncludingThePaymastersGas() public {
        ERC4337.PackedUserOperation memory op =
            _op(PolicyCalls.withTime(PolicyCalls.single(recipient, 0, ""), T));
        // (2,000,000 + 1,000,000 + 100,000) gas at 1 gwei.
        assertEq(policy.cost(op), 3_100_000 gwei);
        op.paymasterAndData =
            abi.encodePacked(makeAddr("paymaster"), uint128(200_000), uint128(50_000), hex"aa");
        assertEq(policy.cost(op), 3_350_000 gwei);

        policy.initializeWithMultiplexer(account, ID, abi.encode(uint256(6_700_000 gwei), DAY));
        assertEq(policy.checkUserOpPolicy(ID, op), _bounds(DAY, T));
        assertEq(policy.checkUserOpPolicy(ID, op), _bounds(DAY, T));
        assertEq(policy.checkUserOpPolicy(ID, op), 1);
    }
}

/// @notice Usage keys: sessions configured with one share their count and gas per account; others count apart.
contract UsageKeyTest is LimitPolicyTest {
    RateLimitPolicy internal rate = new RateLimitPolicy();
    GasPolicy internal gas = new GasPolicy();
    bytes32 internal constant RENEWED = keccak256("renewed config");
    bytes32 internal constant AGENT = keccak256("agent 1");
    bytes32 internal constant RATE_TAG = keccak256("namera.rate-limit");

    function _opAt(uint256 t) internal view returns (ERC4337.PackedUserOperation memory) {
        return _op(PolicyCalls.withTime(PolicyCalls.single(recipient, 0, ""), t));
    }

    function _rate(bytes32 id, bytes memory key) internal {
        rate.initializeWithMultiplexer(
            account,
            id,
            key.length == 0
                ? abi.encode(uint256(2), DAY)
                : abi.encode(uint256(2), DAY, abi.decode(key, (bytes32)))
        );
    }

    function test_sessionsWithOneUsageKeyShareADaysCountAndGas() public {
        _rate(ID, abi.encode(AGENT));
        _rate(RENEWED, abi.encode(AGENT));
        assertEq(rate.checkUserOpPolicy(ID, _opAt(T)), _bounds(DAY, T));
        assertEq(rate.checkUserOpPolicy(RENEWED, _opAt(T)), _bounds(DAY, T));
        assertEq(rate.checkUserOpPolicy(RENEWED, _opAt(T)), 1);
        assertEq(rate.checkUserOpPolicy(ID, _opAt(T)), 1);
        assertEq(rate.usage(RENEWED, address(this), account, RATE_TAG, DAY, T), 2);
        assertEq(rate.usageOfKey(AGENT, address(this), account, RATE_TAG, DAY, T), 2);
        // The next day starts fresh for both.
        assertEq(rate.checkUserOpPolicy(RENEWED, _opAt(T + DAY)), _bounds(DAY, T + DAY));

        ERC4337.PackedUserOperation memory op = _opAt(T);
        uint256 cost = gas.cost(op);
        gas.initializeWithMultiplexer(account, ID, abi.encode(2 * cost, DAY, AGENT));
        gas.initializeWithMultiplexer(account, RENEWED, abi.encode(2 * cost, DAY, AGENT));
        assertEq(gas.checkUserOpPolicy(ID, op), _bounds(DAY, T));
        assertEq(gas.checkUserOpPolicy(RENEWED, op), _bounds(DAY, T));
        assertEq(gas.checkUserOpPolicy(ID, op), 1);
        assertEq(
            gas.usageOfKey(AGENT, address(this), account, keccak256("namera.gas"), DAY, T), 2 * cost
        );
    }

    function test_sessionsWithAnotherKeyOrNoneCountApart() public {
        _rate(ID, abi.encode(AGENT));
        _rate(RENEWED, abi.encode(keccak256("agent 2")));
        _rate("unkeyed", "");
        for (uint256 i; i < 2; ++i) {
            rate.checkUserOpPolicy(ID, _opAt(T));
        }

        assertEq(rate.checkUserOpPolicy(ID, _opAt(T)), 1);
        assertEq(rate.checkUserOpPolicy(RENEWED, _opAt(T)), _bounds(DAY, T));
        assertEq(rate.checkUserOpPolicy("unkeyed", _opAt(T)), _bounds(DAY, T));
        assertEq(rate.usage("unkeyed", address(this), account, RATE_TAG, DAY, T), 1);
    }

    /// @dev A usage key is the owner's per account: the counter is still under the account and the multiplexer.
    function test_aUsageKeyNeverReachesAnotherAccountOrMultiplexer() public {
        _rate(ID, abi.encode(AGENT));
        rate.checkUserOpPolicy(ID, _opAt(T));
        rate.checkUserOpPolicy(ID, _opAt(T));

        address other = makeAddr("other account");
        rate.initializeWithMultiplexer(other, ID, abi.encode(uint256(2), DAY, AGENT));
        assertEq(
            rate.checkUserOpPolicy(
                ID,
                PolicyCalls.op(other, PolicyCalls.withTime(PolicyCalls.single(recipient, 0, ""), T))
            ),
            _bounds(DAY, T)
        );
        address multiplexer = makeAddr("other multiplexer");
        vm.startPrank(multiplexer);
        _rate(ID, abi.encode(AGENT));
        assertEq(rate.checkUserOpPolicy(ID, _opAt(T)), _bounds(DAY, T));
        vm.stopPrank();
        assertEq(rate.usageOfKey(AGENT, multiplexer, account, RATE_TAG, DAY, T), 1);
        assertEq(rate.usageOfKey(AGENT, address(this), account, RATE_TAG, DAY, T), 2);
    }

    function test_reconfiguringWithoutTheKeyReturnsToTheSessionsOwnCount() public {
        _rate(ID, abi.encode(AGENT));
        rate.checkUserOpPolicy(ID, _opAt(T));
        _rate(ID, "");

        assertEq(rate.usage(ID, address(this), account, RATE_TAG, DAY, T), 0);
        assertEq(rate.checkUserOpPolicy(ID, _opAt(T)), _bounds(DAY, T));
        assertEq(rate.usageOfKey(AGENT, address(this), account, RATE_TAG, DAY, T), 1);
    }
}

/// @notice Usage keys on SpendPolicy and ValuePolicy: a renewed or second session shares the account's budget.
contract SharedBudgetTest is LimitPolicyTest {
    SpendPolicy internal spend = new SpendPolicy();
    ValuePolicy internal value = new ValuePolicy();
    bytes32 internal constant RENEWED = keccak256("renewed config");
    bytes32 internal constant AGENT = keccak256("agent 1");

    function _limits(uint256 amount) internal view returns (SpendPolicy.Limit[] memory limits) {
        limits = new SpendPolicy.Limit[](1);
        limits[0] = SpendPolicy.Limit(token, amount, DAY, true, false, 0);
    }

    function test_spendSessionsWithOneKeyShareEachTokensBudget() public {
        spend.initializeWithMultiplexer(account, ID, abi.encode(_limits(100), AGENT));
        spend.initializeWithMultiplexer(account, RENEWED, abi.encode(_limits(100), AGENT));

        assertEq(spend.checkUserOpPolicy(ID, _transferAt(60, T)), _bounds(DAY, T));
        assertEq(spend.checkUserOpPolicy(RENEWED, _transferAt(40, T)), _bounds(DAY, T));
        assertEq(spend.checkUserOpPolicy(RENEWED, _transferAt(1, T)), 1);
        assertEq(spend.checkUserOpPolicy(ID, _transferAt(1, T)), 1);

        bytes32 tag = bytes32(uint256(uint160(token)));
        assertEq(spend.usage(ID, address(this), account, tag, DAY, T), 100);
        assertEq(spend.usage(RENEWED, address(this), account, tag, DAY, T), 100);
        assertEq(spend.usageOfKey(AGENT, address(this), account, tag, DAY, T), 100);
        assertEq(spend.checkUserOpPolicy(RENEWED, _transferAt(100, T + DAY)), _bounds(DAY, T + DAY));
    }

    function test_eachSpendSessionChecksTheSharedUsageAgainstItsOwnLimit() public {
        spend.initializeWithMultiplexer(account, ID, abi.encode(_limits(100), AGENT));
        spend.initializeWithMultiplexer(account, RENEWED, abi.encode(_limits(150), AGENT));
        spend.checkUserOpPolicy(ID, _transferAt(90, T));

        assertEq(spend.checkUserOpPolicy(ID, _transferAt(20, T)), 1);
        assertEq(spend.checkUserOpPolicy(RENEWED, _transferAt(60, T)), _bounds(DAY, T));
        assertEq(spend.checkUserOpPolicy(RENEWED, _transferAt(1, T)), 1);
    }

    function test_spendWithoutAKeyOrWithAnotherCountsApart() public {
        spend.initializeWithMultiplexer(account, ID, abi.encode(_limits(100), AGENT));
        spend.initializeWithMultiplexer(
            account, RENEWED, abi.encode(_limits(100), keccak256("agent 2"))
        );
        spend.initializeWithMultiplexer(account, "unkeyed", abi.encode(_limits(100)));
        spend.checkUserOpPolicy(ID, _transferAt(100, T));

        assertEq(spend.checkUserOpPolicy(RENEWED, _transferAt(100, T)), _bounds(DAY, T));
        assertEq(spend.checkUserOpPolicy("unkeyed", _transferAt(100, T)), _bounds(DAY, T));
    }

    function test_reconfiguringSpendWithoutTheKeyReturnsToTheSessionsOwnCount() public {
        spend.initializeWithMultiplexer(account, ID, abi.encode(_limits(100), AGENT));
        spend.checkUserOpPolicy(ID, _transferAt(100, T));
        spend.initializeWithMultiplexer(account, ID, abi.encode(_limits(100)));

        bytes32 tag = bytes32(uint256(uint160(token)));
        assertEq(spend.usage(ID, address(this), account, tag, DAY, T), 0);
        assertEq(spend.checkUserOpPolicy(ID, _transferAt(100, T)), _bounds(DAY, T));
        assertEq(spend.usageOfKey(AGENT, address(this), account, tag, DAY, T), 100);
    }

    function test_aSpendUsageKeyNeverReachesAnotherAccount() public {
        spend.initializeWithMultiplexer(account, ID, abi.encode(_limits(100), AGENT));
        spend.checkUserOpPolicy(ID, _transferAt(100, T));

        address other = makeAddr("other account");
        spend.initializeWithMultiplexer(other, ID, abi.encode(_limits(100), AGENT));
        ERC4337.PackedUserOperation memory op = _transferAt(100, T);
        op.sender = other;
        assertEq(spend.checkUserOpPolicy(ID, op), _bounds(DAY, T));
    }

    function test_refusesAZeroKeyAKeyWithoutLimitsAndTrailingBytes() public {
        vm.expectRevert(abi.encodeWithSignature("InvalidLimit(uint256)", 0));
        spend.initializeWithMultiplexer(account, ID, abi.encode(_limits(100), bytes32(0)));
        vm.expectRevert(abi.encodeWithSignature("InvalidLimit(uint256)", 0));
        spend.initializeWithMultiplexer(account, ID, abi.encode(new SpendPolicy.Limit[](0), AGENT));
        vm.expectRevert(abi.encodeWithSignature("InvalidLimit(uint256)", 0));
        spend.initializeWithMultiplexer(
            account, ID, abi.encodePacked(abi.encode(_limits(100)), uint256(1))
        );
        vm.expectRevert(abi.encodeWithSignature("InvalidLimit(uint256)", 0));
        spend.initializeWithMultiplexer(
            account, ID, abi.encodePacked(abi.encode(_limits(100), AGENT), uint256(1))
        );
        vm.expectRevert(abi.encodeWithSignature("InvalidLimit(uint256)", 0));
        spend.initializeWithMultiplexer(account, ID, hex"00");
    }

    function test_valueSessionsWithOneKeyShareTheBudget() public {
        value.initializeWithMultiplexer(account, ID, abi.encode(uint256(1 ether), DAY, AGENT));
        value.initializeWithMultiplexer(account, RENEWED, abi.encode(uint256(1 ether), DAY, AGENT));
        ERC4337.PackedUserOperation memory send =
            _op(PolicyCalls.withTime(PolicyCalls.single(recipient, 0.6 ether, ""), T));

        assertEq(value.checkUserOpPolicy(ID, send), _bounds(DAY, T));
        assertEq(value.checkUserOpPolicy(RENEWED, send), 1);
        assertEq(
            value.usageOfKey(AGENT, address(this), account, keccak256("namera.value"), DAY, T),
            0.6 ether
        );
    }

    function test_valueRefusesAZeroKeyAndOtherLengths() public {
        vm.expectRevert(abi.encodeWithSignature("InvalidLimit(uint256)", 0));
        value.initializeWithMultiplexer(account, ID, abi.encode(uint256(1 ether), DAY, bytes32(0)));
        vm.expectRevert(abi.encodeWithSignature("InvalidLimit(uint256)", 0));
        value.initializeWithMultiplexer(
            account, ID, abi.encode(uint256(1 ether), DAY, AGENT, uint256(1))
        );
    }

    function testFuzz_sharedSpendNeverExceedsTheSmallestLimitOfTheSessionsThatSpend(
        uint96 first,
        uint96 second,
        uint96 budget
    ) public {
        spend.initializeWithMultiplexer(account, ID, abi.encode(_limits(budget), AGENT));
        spend.initializeWithMultiplexer(account, RENEWED, abi.encode(_limits(budget), AGENT));
        uint256 spent;
        if (spend.checkUserOpPolicy(ID, _transferAt(first, T)) != 1) spent += first;
        if (spend.checkUserOpPolicy(RENEWED, _transferAt(second, T)) != 1) spent += second;

        assertLe(spent, budget);
    }
}

/// @notice SpendPolicy's native alias (Arc's USDC: one balance, native at 18 decimals over an ERC-20 at 6) and TIP-20
/// memo transfers (Tempo).
contract NativeAliasAndMemoTest is LimitPolicyTest {
    SpendPolicy internal spend = new SpendPolicy();
    uint8 internal constant SHIFT = 12;
    bytes4 internal constant TRANSFER_WITH_MEMO = 0x95777d59;
    bytes4 internal constant TRANSFER_FROM_WITH_MEMO = 0x929c2539;

    function _aliased(uint256 amount) internal view returns (SpendPolicy.Limit[] memory limits) {
        limits = new SpendPolicy.Limit[](1);
        limits[0] = SpendPolicy.Limit(token, amount, DAY, true, true, SHIFT);
    }

    function _nativeAt(uint256 value, uint256 t)
        internal
        view
        returns (ERC4337.PackedUserOperation memory)
    {
        return _op(PolicyCalls.withTime(PolicyCalls.single(recipient, value, ""), t));
    }

    function test_countsNativeValueAgainstTheTokenLimitRoundedUp() public {
        spend.initializeWithMultiplexer(account, ID, abi.encode(_aliased(1_000_000)));

        assertEq(spend.checkUserOpPolicy(ID, _nativeAt(0.6e18, T)), _bounds(DAY, T));
        assertEq(spend.checkUserOpPolicy(ID, _nativeAt(0.4e18 - 1, T)), _bounds(DAY, T));
        // 0.4e18 - 1 wei rounded up to 400,000 units: the budget is full.
        assertEq(
            spend.usage(ID, address(this), account, bytes32(uint256(uint160(token))), DAY, T),
            1_000_000
        );
        assertEq(spend.checkUserOpPolicy(ID, _nativeAt(1, T)), 1);
    }

    function test_oneBudgetAcrossTheTokenAndTheNativeInterface() public {
        spend.initializeWithMultiplexer(account, ID, abi.encode(_aliased(1_000_000)));
        UserOpCalls.Call[] memory calls = new UserOpCalls.Call[](2);
        calls[0] = UserOpCalls.Call(token, 0, PolicyCalls.transfer(recipient, 500_000));
        calls[1] = UserOpCalls.Call(recipient, 0.5e18, "");

        assertEq(
            spend.checkUserOpPolicy(ID, _op(PolicyCalls.withTime(PolicyCalls.batch(calls), T))),
            _bounds(DAY, T)
        );
        assertEq(spend.checkUserOpPolicy(ID, _transferAt(1, T)), 1);
        assertEq(spend.checkUserOpPolicy(ID, _nativeAt(1, T)), 1);
    }

    function test_aLimitWithoutTheAliasIgnoresNativeValue() public {
        SpendPolicy.Limit[] memory limits = new SpendPolicy.Limit[](1);
        limits[0] = SpendPolicy.Limit(token, 1, DAY, true, false, 0);
        spend.initializeWithMultiplexer(account, ID, abi.encode(limits));

        assertEq(spend.checkUserOpPolicy(ID, _nativeAt(100 ether, T)), 0);
    }

    function test_aValueTheBudgetCantHoldFailsWithoutReverting() public {
        SpendPolicy.Limit[] memory limits = new SpendPolicy.Limit[](1);
        limits[0] = SpendPolicy.Limit(token, type(uint256).max, DAY, true, true, 0);
        spend.initializeWithMultiplexer(account, ID, abi.encode(limits));
        UserOpCalls.Call[] memory calls = new UserOpCalls.Call[](2);
        calls[0] = UserOpCalls.Call(token, type(uint256).max, PolicyCalls.transfer(recipient, 1));
        calls[1] = UserOpCalls.Call(recipient, 1, "");

        assertEq(
            spend.checkUserOpPolicy(ID, _op(PolicyCalls.withTime(PolicyCalls.batch(calls), T))), 1
        );
    }

    function test_refusesAShiftAbove30AndAShiftWithoutTheAlias() public {
        SpendPolicy.Limit[] memory limits = new SpendPolicy.Limit[](1);
        limits[0] = SpendPolicy.Limit(token, 1, DAY, true, true, 31);
        vm.expectRevert(abi.encodeWithSignature("InvalidLimit(uint256)", 0));
        spend.initializeWithMultiplexer(account, ID, abi.encode(limits));
        limits[0] = SpendPolicy.Limit(token, 1, DAY, true, false, 12);
        vm.expectRevert(abi.encodeWithSignature("InvalidLimit(uint256)", 0));
        spend.initializeWithMultiplexer(account, ID, abi.encode(limits));
        limits[0] = SpendPolicy.Limit(token, 1, DAY, true, true, 30);
        spend.initializeWithMultiplexer(account, ID, abi.encode(limits));
    }

    function test_theAliasSharesAUsageKey() public {
        bytes32 key = keccak256("agent");
        spend.initializeWithMultiplexer(account, ID, abi.encode(_aliased(1_000_000), key));
        spend.initializeWithMultiplexer(account, "renewed", abi.encode(_aliased(1_000_000), key));

        assertEq(spend.checkUserOpPolicy(ID, _nativeAt(1e18, T)), _bounds(DAY, T));
        assertEq(spend.checkUserOpPolicy("renewed", _transferAt(1, T)), 1);
    }

    function test_countsTip20MemoTransfers() public {
        SpendPolicy.Limit[] memory limits = new SpendPolicy.Limit[](1);
        limits[0] = SpendPolicy.Limit(token, 100, DAY, true, false, 0);
        spend.initializeWithMultiplexer(account, ID, abi.encode(limits));
        bytes memory memo =
            abi.encodeWithSelector(TRANSFER_WITH_MEMO, recipient, 60, bytes32("invoice-42"));
        bytes memory memoFrom = abi.encodeWithSelector(
            TRANSFER_FROM_WITH_MEMO, account, recipient, 40, bytes32("invoice-43")
        );

        assertEq(
            spend.checkUserOpPolicy(
                ID, _op(PolicyCalls.withTime(PolicyCalls.single(token, 0, memo), T))
            ),
            _bounds(DAY, T)
        );
        assertEq(
            spend.checkUserOpPolicy(
                ID, _op(PolicyCalls.withTime(PolicyCalls.single(token, 0, memoFrom), T))
            ),
            _bounds(DAY, T)
        );
        assertEq(spend.checkUserOpPolicy(ID, _transferAt(1, T)), 1);
    }

    function test_aTruncatedMemoTransferCountsAsUnlimited() public {
        SpendPolicy.Limit[] memory limits = new SpendPolicy.Limit[](1);
        limits[0] = SpendPolicy.Limit(token, type(uint128).max, DAY, true, false, 0);
        spend.initializeWithMultiplexer(account, ID, abi.encode(limits));
        bytes memory truncated =
            abi.encodePacked(TRANSFER_WITH_MEMO, bytes32(uint256(uint160(recipient))));

        assertEq(
            spend.checkUserOpPolicy(
                ID, _op(PolicyCalls.withTime(PolicyCalls.single(token, 0, truncated), T))
            ),
            1
        );
    }

    function testFuzz_tokenAndNativeSpendingNeverExceedTheBudget(
        uint64 tokens,
        uint96 native,
        uint64 budget
    ) public {
        spend.initializeWithMultiplexer(account, ID, abi.encode(_aliased(budget)));
        uint256 counted;
        if (spend.checkUserOpPolicy(ID, _transferAt(tokens, T)) != 1) counted += tokens;
        if (spend.checkUserOpPolicy(ID, _nativeAt(native, T)) != 1) {
            counted += native / 1e12 + (native % 1e12 == 0 ? 0 : 1);
        }

        assertLe(counted, budget);
    }
}
