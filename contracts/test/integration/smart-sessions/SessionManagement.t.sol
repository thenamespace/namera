// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {ERC4337} from "solady/accounts/ERC4337.sol";

import {
    ActionId,
    ERC7739Context,
    ERC7739ContextHashes,
    PermissionId,
    PolicyData,
    Session
} from "src/smart-sessions/DataTypes.sol";
import {ISmartSession} from "src/smart-sessions/ISmartSession.sol";
import {ISessionValidator} from "src/smart-sessions/interfaces/ISessionValidator.sol";
import {IdLib} from "src/smart-sessions/lib/IdLib.sol";

import {SessionBuilder} from "../../utils/SessionBuilder.sol";
import {SmartSessionTestBase} from "../../utils/SmartSessionTestBase.sol";
import {MockAccount} from "../../utils/mocks/MockAccount.sol";
import {MockPolicy, MockPolicyConfig} from "../../utils/mocks/MockPolicy.sol";

contract SessionManagementTest is SmartSessionTestBase {
    using SessionBuilder for Session;

    bytes32 internal constant APP_DOMAIN = keccak256("app domain");
    string internal constant CONTENT = "Mail(address to)";

    function test_enableSessions_returnsPermissionIds() public {
        Session[] memory sessions = new Session[](2);
        sessions[0] = defaultSession();
        sessions[1] = defaultSession();
        sessions[1].salt = keccak256("second");

        vm.prank(address(account));
        PermissionId[] memory ids = smartSession.enableSessions(sessions);

        assertEq(ids.length, 2);
        for (uint256 i; i < 2; ++i) {
            assertEq(
                PermissionId.unwrap(ids[i]),
                PermissionId.unwrap(smartSession.getPermissionId(sessions[i]))
            );
            assertTrue(smartSession.isPermissionEnabled(ids[i], address(account)));
        }
        assertEq(smartSession.getPermissionIDs(address(account)).length, 2);
    }

    function test_enableSessions_storesValidatorAndConfig() public {
        Session memory session = defaultSession();
        PermissionId permissionId = enableSession(session);

        (address validator, bytes memory config) =
            smartSession.getSessionValidatorAndConfig(address(account), permissionId);

        assertEq(validator, address(sessionValidator));
        assertEq(config, session.sessionValidatorInitData);
        assertTrue(smartSession.isISessionValidatorSet(permissionId, address(account)));
    }

    function test_enableSessions_storesPoliciesAndActions() public {
        Session memory session =
            defaultSession().withUserOpPolicy(address(policy), MockPolicyConfig.allow());
        PermissionId permissionId = enableSession(session);

        assertEq(smartSession.getUserOpPolicies(address(account), permissionId)[0], address(policy));
        assertTrue(
            smartSession.areUserOpPoliciesEnabled(
                address(account), permissionId, session.userOpPolicies
            )
        );
        assertTrue(smartSession.areActionsEnabled(address(account), permissionId, session.actions));
        assertEq(smartSession.getEnabledActions(address(account), permissionId).length, 1);
    }

    function test_enableSessions_storesERC7739ContentAndPolicies() public {
        Session memory session = defaultSession()
            .withERC7739Content(APP_DOMAIN, CONTENT)
            .withERC1271Policy(address(policy), MockPolicyConfig.allow());
        PermissionId permissionId = enableSession(session);

        ERC7739ContextHashes[] memory contents =
            smartSession.getEnabledERC7739Content(address(account), permissionId);

        assertEq(contents.length, 1);
        assertEq(contents[0].appDomainSeparator, APP_DOMAIN);
        assertEq(contents[0].contentNameHashes[0], keccak256(bytes(CONTENT)));
        assertTrue(
            smartSession.isERC7739ContentEnabled(
                address(account), permissionId, APP_DOMAIN, CONTENT
            )
        );
        assertEq(
            smartSession.getERC1271Policies(address(account), permissionId)[0], address(policy)
        );
    }

    function test_RevertWhen_noSessionsAreGiven() public {
        vm.prank(address(account));
        vm.expectRevert(ISmartSession.InvalidData.selector);
        smartSession.enableSessions(new Session[](0));
    }

    function test_RevertWhen_policyDoesNotSupportItsType() public {
        MockPolicy silentPolicy = new MockPolicy(false);
        Session memory session =
            defaultSession().withUserOpPolicy(address(silentPolicy), MockPolicyConfig.allow());

        vm.expectRevert(
            abi.encodeWithSelector(ISmartSession.UnsupportedPolicy.selector, address(silentPolicy))
        );
        enableSession(session);
    }

    function test_RevertWhen_sessionValidatorIsMissing() public {
        Session memory session = defaultSession();
        session.sessionValidator = ISessionValidator(address(0));

        vm.expectRevert(
            abi.encodeWithSelector(ISmartSession.InvalidISessionValidator.selector, address(0))
        );
        enableSession(session);
    }

    function test_RevertWhen_actionTargetsZeroAddress() public {
        Session memory session = _withoutActions()
            .withAction(address(0), SET_VALUE, address(policy), MockPolicyConfig.allow());

        vm.expectRevert(ISmartSession.InvalidActionId.selector);
        enableSession(session);
    }

    function test_RevertWhen_actionTargetsTheModule() public {
        Session memory session = _withoutActions()
            .withAction(address(smartSession), SET_VALUE, address(policy), MockPolicyConfig.allow());

        vm.expectRevert(ISmartSession.InvalidActionId.selector);
        enableSession(session);
    }

    function test_removeSession_clearsAllSessionState() public {
        Session memory session = defaultSession()
            .withUserOpPolicy(address(policy), MockPolicyConfig.allow())
            .withERC7739Content(APP_DOMAIN, CONTENT)
            .withERC1271Policy(address(policy), MockPolicyConfig.allow())
            .withValidity(1, 1000)
            .withPaymaster();
        PermissionId permissionId = enableSession(session);

        vm.prank(address(account));
        smartSession.removeSession(permissionId);

        assertFalse(smartSession.isPermissionEnabled(permissionId, address(account)));
        assertFalse(smartSession.isISessionValidatorSet(permissionId, address(account)));
        assertEq(smartSession.getUserOpPolicies(address(account), permissionId).length, 0);
        assertEq(smartSession.getERC1271Policies(address(account), permissionId).length, 0);
        assertEq(smartSession.getEnabledActions(address(account), permissionId).length, 0);
        assertFalse(
            smartSession.isActionPolicyEnabled(
                address(account),
                permissionId,
                IdLib.toActionId(address(target), SET_VALUE),
                address(policy)
            )
        );
        assertEq(smartSession.getEnabledERC7739Content(address(account), permissionId).length, 0);
        (, bytes memory config) =
            smartSession.getSessionValidatorAndConfig(address(account), permissionId);
        assertEq(config.length, 0);
        (uint48 validAfter, uint48 validUntil) =
            smartSession.getSessionValidity(permissionId, address(account));
        assertEq(validAfter + validUntil, 0);
        // Enabling the session spent one nonce, removing it another.
        assertEq(smartSession.getNonce(permissionId, address(account)), 2);
    }

    /// @dev The validator, the window and the paymaster permit share the session record's slots: a re-enable keeps the
    /// validator and takes the new window and permit.
    function test_reenabling_keepsTheValidatorAndTakesTheNewWindowAndPermit() public {
        Session memory session = defaultSession()
            .withValidity(10, 1000)
            .withPaymaster()
            .withUserOpPolicy(address(policy), MockPolicyConfig.allow());
        PermissionId permissionId = enableSession(session);

        session.validAfter = 20;
        session.validUntil = 0;
        session.permitERC4337Paymaster = false;
        enableSession(session);

        (uint48 validAfter, uint48 validUntil) =
            smartSession.getSessionValidity(permissionId, address(account));
        assertEq(validAfter, 20);
        assertEq(validUntil, 0);
        assertTrue(smartSession.isISessionValidatorSet(permissionId, address(account)));
        ERC4337.PackedUserOperation memory op = userOp(callSetValue(1));
        op.paymasterAndData = abi.encodePacked(makeAddr("paymaster"), uint128(1e5), uint128(1e5));
        vm.expectRevert(
            abi.encodeWithSelector(
                ISmartSession.PaymasterValidationNotEnabled.selector, permissionId
            )
        );
        validate(signUse(op, permissionId));
    }

    /// @dev Removing a session clears its paymaster permit with the record: enabling it again without one refuses
    /// sponsored operations.
    function test_removeSession_clearsThePaymasterPermit() public {
        Session memory session = defaultSession()
            .withPaymaster()
            .withUserOpPolicy(address(policy), MockPolicyConfig.allow());
        PermissionId permissionId = enableSession(session);
        vm.prank(address(account));
        smartSession.removeSession(permissionId);

        session.permitERC4337Paymaster = false;
        enableSession(session);

        ERC4337.PackedUserOperation memory op = userOp(callSetValue(1));
        op.paymasterAndData = abi.encodePacked(makeAddr("paymaster"), uint128(1e5), uint128(1e5));
        vm.expectRevert(
            abi.encodeWithSelector(
                ISmartSession.PaymasterValidationNotEnabled.selector, permissionId
            )
        );
        validate(signUse(op, permissionId));
    }

    function test_removedSession_cannotValidate() public {
        PermissionId permissionId = enableSession(defaultSession());
        vm.prank(address(account));
        smartSession.removeSession(permissionId);
        ERC4337.PackedUserOperation memory op = signUse(userOp(callSetValue(1)), permissionId);

        vm.expectRevert(
            abi.encodeWithSelector(ISmartSession.InvalidPermissionId.selector, permissionId)
        );
        validate(op);
    }

    function test_removedSession_canBeEnabledAgain() public {
        Session memory session = defaultSession();
        PermissionId permissionId = enableSession(session);
        vm.prank(address(account));
        smartSession.removeSession(permissionId);

        enableSession(session);

        handleOp(signUse(userOp(callSetValue(4)), permissionId));
        assertEq(target.value(), 4);
    }

    function test_revokeEnableSignature_reportsEachNewNonce() public {
        PermissionId permissionId = smartSession.getPermissionId(defaultSession());
        vm.startPrank(address(account));
        for (uint256 expected = 1; expected <= 2; ++expected) {
            vm.expectEmit(address(smartSession));
            emit ISmartSession.NonceIterated(permissionId, address(account), expected);
            smartSession.revokeEnableSignature(permissionId);
        }
        vm.stopPrank();
    }

    /// @dev Regression (internal review, finding 12): reconfiguring a session directly spends its enable nonce, so an
    /// unused enable signature can't restore what the owner changed.
    function test_reconfiguring_spendsTheEnableNonce() public {
        PermissionId permissionId = enableSession(defaultSession());
        uint256 nonce = smartSession.getNonce(permissionId, address(account));
        PolicyData[] memory policies = new PolicyData[](1);
        policies[0] = PolicyData(address(policy), MockPolicyConfig.allow());
        address[] memory removed = new address[](1);
        removed[0] = address(policy);

        vm.startPrank(address(account));
        smartSession.enableUserOpPolicies(permissionId, policies);
        smartSession.disableUserOpPolicies(permissionId, removed);
        smartSession.setPermit4337Paymaster(permissionId, true);
        smartSession.disableActionId(permissionId, IdLib.toActionId(address(target), SET_VALUE));
        vm.stopPrank();

        assertEq(smartSession.getNonce(permissionId, address(account)), nonce + 4);
    }

    /// @dev Regression (internal review, finding 17): uninstalling starts a new nonce epoch, so the unused enable
    /// signature of a session that was never enabled can't enable it after a reinstall.
    function test_uninstalling_spendsTheUnusedEnableSignaturesOfEverySession() public {
        Session memory session = defaultSession();
        PermissionId permissionId = smartSession.getPermissionId(session);
        ERC4337.PackedUserOperation memory op = signEnable(userOp(callSetValue(1)), session);

        vm.startPrank(address(account));
        account.uninstallModule(MODULE_TYPE_VALIDATOR, address(smartSession), "");
        account.installModule(MODULE_TYPE_VALIDATOR, address(smartSession), "");
        vm.stopPrank();

        // Uninstalling and reinstalling each start an epoch.
        assertEq(smartSession.getNonce(permissionId, address(account)), uint256(2) << 128);
        vm.expectRevert();
        validate(op);
    }

    /// @dev Regression (reinstall epoch): Kernel ignores a failed `onUninstall`, which also undoes its epoch bump, so
    /// reinstalling starts a new epoch itself. Here the account installs again with no epoch bump from `onUninstall`.
    function test_reinstalling_spendsUnusedEnableSignaturesEvenWhenUninstallingFailed() public {
        Session memory session = defaultSession();
        ERC4337.PackedUserOperation memory op = signEnable(userOp(callSetValue(1)), session);

        vm.prank(address(account));
        smartSession.onInstall("");

        vm.expectPartialRevert(ISmartSession.HashMismatch.selector);
        validate(op);
    }

    /// @dev The first install keeps epoch 0, so an enable signature made before the account installed Smart Sessions
    /// (a counterfactual account's) stays valid.
    function test_firstInstall_keepsEarlierEnableSignaturesValid() public {
        MockAccount fresh = new MockAccount(owner);
        ERC4337.PackedUserOperation memory op =
            signEnable(userOp(address(fresh), callSetValue(1)), defaultSession());

        installSmartSession(address(fresh), "");

        assertEq(validate(op), VALID);
    }

    /// @dev Regression (internal review, finding 9): a policy listed twice would keep only its last configuration.
    function test_RevertWhen_aPolicyIsListedTwice() public {
        Session memory session = defaultSession()
            .withUserOpPolicy(address(policy), MockPolicyConfig.allow())
            .withUserOpPolicy(address(policy), MockPolicyConfig.deny());

        vm.expectRevert(
            abi.encodeWithSelector(ISmartSession.UnsupportedPolicy.selector, address(policy))
        );
        enableSession(session);
    }

    /// @dev Regression (rerun review, finding 7): an action listed twice would keep only its last entry's
    /// configurations.
    function test_RevertWhen_anActionIsListedTwice() public {
        Session memory session = defaultSession()
            .withAction(address(target), SET_VALUE, address(policy), MockPolicyConfig.allow())
            .withAction(address(target), SET_VALUE, address(policy), MockPolicyConfig.deny());

        vm.expectRevert(ISmartSession.InvalidActionId.selector);
        enableSession(session);
    }

    function test_RevertWhen_removingTheEmptyPermissionId() public {
        vm.prank(address(account));
        vm.expectRevert(
            abi.encodeWithSelector(ISmartSession.InvalidSession.selector, PermissionId.wrap(0))
        );
        smartSession.removeSession(PermissionId.wrap(0));
    }

    function test_areEnabled_isFalseForUnknownPolicies() public {
        PermissionId permissionId = enableSession(defaultSession());
        PolicyData[] memory unknown = new PolicyData[](1);
        unknown[0] = PolicyData(makeAddr("unknown"), "");

        assertFalse(smartSession.areUserOpPoliciesEnabled(address(account), permissionId, unknown));
        assertTrue(
            smartSession.areUserOpPoliciesEnabled(
                address(account), permissionId, new PolicyData[](0)
            )
        );
    }

    function test_areActionsEnabled_isFalseForActionWithUnknownPolicy() public {
        Session memory session = defaultSession();
        PermissionId permissionId = enableSession(session);
        session.actions[0].actionPolicies[0].policy = makeAddr("unknown");

        assertFalse(smartSession.areActionsEnabled(address(account), permissionId, session.actions));
    }

    function test_policyViews_areFalseForPoliciesNotEnabled() public {
        Session memory session =
            defaultSession().withERC1271Policy(address(policy), MockPolicyConfig.allow());
        PermissionId permissionId = enableSession(session);
        address unknown = makeAddr("unknown");
        PolicyData[] memory unknownPolicies = new PolicyData[](1);
        unknownPolicies[0] = PolicyData(unknown, "");
        ActionId actionId = IdLib.toActionId(address(target), SET_VALUE);

        assertTrue(
            smartSession.isERC1271PolicyEnabled(address(account), permissionId, address(policy))
        );
        assertFalse(smartSession.isERC1271PolicyEnabled(address(account), permissionId, unknown));
        assertFalse(
            smartSession.areERC1271PoliciesEnabled(address(account), permissionId, unknownPolicies)
        );
        assertTrue(
            smartSession.isActionPolicyEnabled(
                address(account), permissionId, actionId, address(policy)
            )
        );
        assertFalse(
            smartSession.isActionPolicyEnabled(address(account), permissionId, actionId, unknown)
        );
    }

    function test_contextWithoutContentNames_enablesNoContent() public {
        Session memory session = defaultSession();
        session.erc7739Policies.allowedERC7739Content = new ERC7739Context[](1);
        session.erc7739Policies.allowedERC7739Content[0] =
            ERC7739Context(APP_DOMAIN, new string[](0));
        PermissionId permissionId = enableSession(session);

        assertEq(smartSession.getEnabledERC7739Content(address(account), permissionId).length, 0);
    }

    function _withoutActions() internal view returns (Session memory) {
        return SessionBuilder.create(
            ISessionValidator(address(sessionValidator)),
            SessionBuilder.ecdsaConfig(sessionSigner),
            keccak256("no actions")
        );
    }
}
