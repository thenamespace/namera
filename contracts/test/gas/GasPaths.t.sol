// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {Vm} from "forge-std/Vm.sol";
import {ERC4337} from "solady/accounts/ERC4337.sol";

import {SessionHook} from "src/hooks/SessionHook.sol";
import {AllowPolicy} from "src/policies/AllowPolicy.sol";
import {ArgPolicy} from "src/policies/ArgPolicy.sol";
import {GasPolicy} from "src/policies/GasPolicy.sol";
import {RateLimitPolicy} from "src/policies/RateLimitPolicy.sol";
import {SignaturePolicy} from "src/policies/SignaturePolicy.sol";
import {SpendPolicy} from "src/policies/SpendPolicy.sol";
import {ValuePolicy} from "src/policies/ValuePolicy.sol";
import {Conditions} from "src/policies/lib/Conditions.sol";
import {UserOpCalls} from "src/policies/lib/UserOpCalls.sol";
import {
    ActionId,
    ChainDigest,
    EnableSession,
    PermissionId,
    Session,
    SmartSessionMode
} from "src/smart-sessions/DataTypes.sol";
import {ISessionValidator} from "src/smart-sessions/interfaces/ISessionValidator.sol";

import {KernelSessionHookTest} from "../accounts/Kernel.t.sol";
import {ERC7739Signer} from "../utils/ERC7739Signer.sol";
import {PointerPolicy} from "../utils/PointerPolicy.sol";
import {PolicyCalls} from "../utils/PolicyCalls.sol";
import {SessionBuilder} from "../utils/SessionBuilder.sol";
import {WebAuthnTestBase} from "../utils/WebAuthnTestBase.sol";
import {MockERC20} from "../utils/mocks/MockERC20.sol";
import {MockExecutionPolicy} from "../utils/mocks/MockExecutionPolicy.sol";
import {MockPaymaster, MockRouter, P256AlwaysValid, WordsPolicy} from "./GasMocks.sol";

interface IKernelGas {
    function validateUserOp(
        ERC4337.PackedUserOperation calldata userOp,
        bytes32 userOpHash,
        uint256 missingAccountFunds
    ) external payable returns (uint256);

    function executeUserOp(ERC4337.PackedUserOperation calldata userOp, bytes32 userOpHash)
        external
        payable;

    function isValidSignature(bytes32 hash, bytes calldata signature) external view returns (bytes4);

    function installModule(uint256 moduleType, address module, bytes calldata initData)
        external
        payable;

    function uninstallModule(uint256 moduleType, address module, bytes calldata deInitData)
        external
        payable;

    function initialize(
        bytes21 rootValidator,
        address hook,
        bytes calldata validatorData,
        bytes calldata hookData,
        bytes[] calldata initConfig
    ) external;
}

interface IKernelFactoryGas {
    function createAccount(bytes calldata data, bytes32 salt) external payable returns (address);
    function getAddress(bytes calldata data, bytes32 salt) external view returns (address);
}

/// @notice The gas of every end-user path on Kernel 3.3's deployed bytecode with SessionHook bound (the SDK's
/// production install), recorded in `snapshots/GasPaths.json` and checked by `pnpm snapshot:check`.
/// @dev Run with `--isolate`, so each top-level call is its own transaction with cold accounts and slots. An operation
/// is measured three ways: `validateUserOp` and `executeUserOp` each called as the EntryPoint, minus the probe
/// transaction's 21,000 and calldata (`.validation`, `.execution`), then the whole one-operation `handleOps` bundle
/// (`.bundle`, before refunds) and what the EntryPoint charged (`.actual`), with `callGasLimit` tightened so
/// EntryPoint v0.7's 10% penalty on unused execution gas stays small and `preVerificationGas` 0.
contract GasPathsTest is KernelSessionHookTest, WebAuthnTestBase {
    using SessionBuilder for Session;

    string internal constant GROUP = "GasPaths";
    bytes32 internal constant USER_OP_EVENT =
        keccak256("UserOperationEvent(bytes32,address,address,uint256,bool,uint256,uint256)");
    uint256 internal constant T0 = 20_000 days + 100;
    address internal constant BENEFICIARY = address(0xbeef);
    bytes4 internal constant TRANSFER = 0xa9059cbb;
    bytes4 internal constant APPROVE = 0x095ea7b3;

    AllowPolicy internal allowPolicy;
    ArgPolicy internal argPolicy;
    SpendPolicy internal spendPolicy;
    ValuePolicy internal valuePolicy;
    RateLimitPolicy internal rateLimitPolicy;
    GasPolicy internal gasPolicy;
    SignaturePolicy internal signaturePolicy;
    WordsPolicy internal wordsPolicyA;
    WordsPolicy internal wordsPolicyB;
    PointerPolicy internal pointerPolicyA;
    PointerPolicy internal pointerPolicyB;
    MockERC20 internal usdc;
    MockERC20 internal weth;
    MockRouter internal router;
    MockPaymaster internal paymaster;
    address internal recipient;
    address internal webAuthn;

    enum SignerKind {
        Ecdsa,
        Ecdsa2Of3,
        WebAuthnSolidity,
        WebAuthnPrecompile
    }

    SignerKind internal signerKind;
    uint256[3] internal keys;
    TestPasskey internal passkey;
    bool internal sponsored;

    function setUp() public override {
        super.setUp();
        vm.warp(T0);
        allowPolicy = new AllowPolicy();
        argPolicy = new ArgPolicy();
        spendPolicy = new SpendPolicy();
        valuePolicy = new ValuePolicy();
        rateLimitPolicy = new RateLimitPolicy();
        gasPolicy = new GasPolicy();
        signaturePolicy = new SignaturePolicy();
        wordsPolicyA = new WordsPolicy();
        wordsPolicyB = new WordsPolicy();
        pointerPolicyA = new PointerPolicy();
        pointerPolicyB = new PointerPolicy();
        usdc = new MockERC20();
        weth = new MockERC20();
        router = new MockRouter();
        paymaster = new MockPaymaster();
        entryPoint.depositTo{value: 10 ether}(address(paymaster));
        recipient = makeAddr("recipient");
        // Accounts and balances that already exist, so no path pays for a new account or a zero-to-nonzero balance.
        vm.deal(BENEFICIARY, 1);
        usdc.mint(smartAccount, 1_000_000e6);
        usdc.mint(recipient, 1);
        weth.mint(smartAccount, 1);
        vm.deal(recipient, 1);
        webAuthn = vm.deployCode("WebAuthnValidator.sol:WebAuthnValidator");
        keys = [uint256(keccak256("k1")), uint256(keccak256("k2")), uint256(keccak256("k3"))];
        passkey = _passkey("agent passkey");
        entryPoint.depositTo{value: 10 ether}(smartAccount);
    }

    // -----------------------------------------------------------------------------------------------------------------
    // Session shapes
    // -----------------------------------------------------------------------------------------------------------------

    function _validator() internal view returns (ISessionValidator, bytes memory) {
        if (signerKind == SignerKind.Ecdsa) {
            return (
                ISessionValidator(address(sessionValidator)),
                SessionBuilder.ecdsaConfig(sessionSigner)
            );
        }
        if (signerKind == SignerKind.Ecdsa2Of3) {
            return (
                ISessionValidator(address(sessionValidator)),
                SessionBuilder.ecdsaConfig(2, _sortedSigners())
            );
        }
        TestPasskey[] memory list = new TestPasskey[](1);
        list[0] = passkey;
        return (ISessionValidator(webAuthn), _installData(1, list));
    }

    function _sortedSigners() internal view returns (address[] memory signers) {
        signers = new address[](3);
        for (uint256 i; i < 3; ++i) {
            signers[i] = vm.addr(keys[i]);
        }
        for (uint256 i = 1; i < 3; ++i) {
            for (uint256 j = i; j > 0 && signers[j - 1] > signers[j]; --j) {
                (signers[j - 1], signers[j]) = (signers[j], signers[j - 1]);
            }
        }
    }

    function _base(bytes32 salt) internal view returns (Session memory session) {
        (ISessionValidator validator, bytes memory data) = _validator();
        // The SDK always sets an end (validUntil).
        session = SessionBuilder.create(validator, data, salt)
            .withValidity(uint48(T0 - 60), uint48(T0 + 30 days));
        if (sponsored) session = session.withPaymaster();
    }

    function _rule(Conditions.Condition condition, uint256 offset, bytes32 ref)
        internal
        pure
        returns (ArgPolicy.Rule memory rule)
    {
        rule.condition = condition;
        rule.offset = offset;
        rule.refs = new bytes32[](1);
        rule.refs[0] = ref;
    }

    function _transferRules() internal view returns (bytes memory) {
        ArgPolicy.Rule[] memory rules = new ArgPolicy.Rule[](2);
        rules[0] = _rule(Conditions.Condition.Eq, 0, bytes32(uint256(uint160(recipient))));
        rules[1] = _rule(Conditions.Condition.Lte, 32, bytes32(uint256(10_000e6)));
        return abi.encode(rules);
    }

    function _swapRules() internal view returns (bytes memory) {
        ArgPolicy.Rule[] memory rules = new ArgPolicy.Rule[](3);
        rules[0] = _rule(Conditions.Condition.Eq, 0, bytes32(uint256(uint160(address(usdc)))));
        rules[1] = _rule(Conditions.Condition.Eq, 96, bytes32(uint256(uint160(smartAccount))));
        rules[2] = _rule(Conditions.Condition.Lte, 160, bytes32(uint256(10_000e6)));
        return abi.encode(rules);
    }

    function _spendLimits() internal view returns (bytes memory) {
        SpendPolicy.Limit[] memory limits = new SpendPolicy.Limit[](1);
        limits[0] = SpendPolicy.Limit(address(usdc), 100_000e6, 1 days, true, false, 0);
        return abi.encode(limits);
    }

    function _daily(uint256 amount) internal pure returns (bytes memory) {
        return abi.encode(amount, uint256(1 days));
    }

    /// A USDC transfer to one recipient under ArgPolicy (1 policy).
    function _transfer1() internal view returns (Session memory) {
        return _base("transfer1")
            .withAction(address(usdc), TRANSFER, address(argPolicy), _transferRules());
    }

    /// `_transfer1` plus a daily SpendPolicy and GasPolicy (3 policies).
    function _transfer3() internal view returns (Session memory) {
        return _base("transfer3")
            .withAction(address(usdc), TRANSFER, address(argPolicy), _transferRules())
            .withUserOpPolicy(address(spendPolicy), _spendLimits())
            .withUserOpPolicy(address(gasPolicy), _daily(1 ether));
    }

    /// Approve under AllowPolicy, `exactInputSingle` under ArgPolicy, daily Value, RateLimit and Gas (5 policies).
    function _swap5() internal view returns (Session memory) {
        return _base("swap5")
            .withAction(address(usdc), APPROVE, address(allowPolicy), "")
            .withAction(
                address(router),
                MockRouter.exactInputSingle.selector,
                address(argPolicy),
                _swapRules()
            )
            .withUserOpPolicy(address(valuePolicy), _daily(1 ether))
            .withUserOpPolicy(address(rateLimitPolicy), _daily(100))
            .withUserOpPolicy(address(gasPolicy), _daily(1 ether));
    }

    /// `_swap5` plus a daily SpendPolicy (6 policies).
    function _swap6() internal view returns (Session memory session) {
        session = _swap5();
        session.salt = "swap6";
        session = session.withUserOpPolicy(address(spendPolicy), _spendLimits());
    }

    /// Native transfers to one recipient under AllowPolicy, daily Value and Gas.
    function _native() internal view returns (Session memory) {
        return _base("native")
            .withAction(recipient, 0xffffffff, address(allowPolicy), "")
            .withUserOpPolicy(address(valuePolicy), _daily(1 ether))
            .withUserOpPolicy(address(gasPolicy), _daily(1 ether));
    }

    /// `Policy.anyCall` with a daily GasPolicy.
    function _fallback() internal view returns (Session memory) {
        return _base("fallback")
            .withFallbackAction(address(allowPolicy), "")
            .withUserOpPolicy(address(gasPolicy), _daily(1 ether));
    }

    function _words(uint256 seed) internal pure returns (bytes memory) {
        uint256[10] memory words;
        for (uint256 i; i < 10; ++i) {
            words[i] = uint256(keccak256(abi.encode(seed, i))) >> 1;
        }
        return abi.encode(words);
    }

    /// A downstream integrator's agent (bluechip's shape): two own user operation policies with ten-word configs, a
    /// daily operation count and gas budget, USDC transfers under AllowPolicy, and USDC permits under SignaturePolicy
    /// (`_withPermit`).
    function _integrator() internal view returns (Session memory) {
        return _withPermit(
            _base("integrator")
                .withAction(address(usdc), TRANSFER, address(allowPolicy), "")
                .withUserOpPolicy(address(wordsPolicyA), _words(1))
                .withUserOpPolicy(address(wordsPolicyB), _words(2))
                .withUserOpPolicy(address(rateLimitPolicy), _daily(100))
                .withUserOpPolicy(address(gasPolicy), _daily(1 ether)),
            true
        );
    }

    /// `_integrator` with its two own policies keeping 40-word configs in SSTORE2 data contracts (`PointerPolicy`,
    /// the content-addressed shape `PolicyBase` allows), under `salt`: a renewal is the same configs under another salt.
    function _integratorSstore2(bytes32 salt) internal view returns (Session memory) {
        return _withPermit(
            _base(salt)
                .withAction(address(usdc), TRANSFER, address(allowPolicy), "")
                .withUserOpPolicy(address(pointerPolicyA), _words40(1))
                .withUserOpPolicy(address(pointerPolicyB), _words40(2))
                .withUserOpPolicy(address(rateLimitPolicy), _daily(100))
                .withUserOpPolicy(address(gasPolicy), _daily(1 ether)),
            true
        );
    }

    function _words40(uint256 seed) internal pure returns (bytes memory) {
        uint256[40] memory words;
        for (uint256 i; i < 40; ++i) {
            words[i] = uint256(keccak256(abi.encode(seed, i)));
        }
        return abi.encode(words);
    }

    // -----------------------------------------------------------------------------------------------------------------
    // Calls
    // -----------------------------------------------------------------------------------------------------------------

    function _transferCall(uint256 amount) internal view returns (bytes memory) {
        return PolicyCalls.withTime(
            PolicyCalls.single(address(usdc), 0, PolicyCalls.transfer(recipient, amount)), T0
        );
    }

    function _transferBatch3() internal view returns (bytes memory) {
        UserOpCalls.Call[] memory calls = new UserOpCalls.Call[](3);
        for (uint256 i; i < 3; ++i) {
            calls[i] = UserOpCalls.Call(address(usdc), 0, PolicyCalls.transfer(recipient, 1e6 + i));
        }
        return PolicyCalls.withTime(PolicyCalls.batch(calls), T0);
    }

    function _approveSwapBatch() internal view returns (bytes memory) {
        UserOpCalls.Call[] memory calls = new UserOpCalls.Call[](2);
        calls[0] = UserOpCalls.Call(address(usdc), 0, PolicyCalls.approve(address(router), 100e6));
        calls[1] = UserOpCalls.Call(
            address(router),
            0,
            abi.encodeCall(
                MockRouter.exactInputSingle,
                (MockRouter.ExactInputSingleParams(
                        address(usdc), address(weth), 500, smartAccount, T0 + 1 hours, 100e6, 0, 0
                    ))
            )
        );
        return PolicyCalls.withTime(PolicyCalls.batch(calls), T0);
    }

    function _nativeCall() internal view returns (bytes memory) {
        return PolicyCalls.withTime(PolicyCalls.single(recipient, 0.01 ether, ""), T0);
    }

    // -----------------------------------------------------------------------------------------------------------------
    // Operations and measurement
    // -----------------------------------------------------------------------------------------------------------------

    function _sessionSignature(bytes32 opHash, PermissionId permissionId)
        internal
        view
        returns (bytes memory signature)
    {
        bytes32 bound = keccak256(abi.encode(opHash, permissionId));
        if (signerKind == SignerKind.Ecdsa) return signEthMessage(sessionKey, bound);
        if (signerKind == SignerKind.Ecdsa2Of3) {
            address[] memory sorted = _sortedSigners();
            for (uint256 i; i < 2; ++i) {
                for (uint256 k; k < 3; ++k) {
                    if (vm.addr(keys[k]) == sorted[i]) {
                        signature = abi.encodePacked(signature, signEthMessage(keys[k], bound));
                    }
                }
            }
            return signature;
        }
        return _signature(
            signerKind == SignerKind.WebAuthnSolidity ? BACKEND_SOLIDITY : BACKEND_PRECOMPILE,
            _assert(passkey, bound)
        );
    }

    function _operation(address sender, bytes memory callData, uint256 callGas)
        internal
        view
        returns (ERC4337.PackedUserOperation memory op)
    {
        op = userOp(sender, callData);
        op.accountGasLimits = bytes32((uint256(3_000_000) << 128) | callGas);
        op.preVerificationGas = 0;
        if (sponsored) {
            op.paymasterAndData =
                abi.encodePacked(address(paymaster), uint128(100_000), uint128(50_000));
        }
    }

    function _signed(
        SmartSessionMode mode,
        Session memory session,
        bytes memory callData,
        uint256 callGas
    ) internal view returns (ERC4337.PackedUserOperation memory op) {
        op = _operation(smartAccount, callData, callGas);
        PermissionId permissionId = smartSession.getPermissionId(session);
        bytes memory signature = _sessionSignature(userOpHash(op), permissionId);
        op.signature = mode == SmartSessionMode.USE
            ? abi.encodePacked(SmartSessionMode.USE, permissionId, signature)
            : encodeEnableSignature(
                SmartSessionMode.ENABLE,
                enableData(op.sender, session, SmartSessionMode.ENABLE),
                signature
            );
    }

    function _txOverhead(bytes memory data) internal pure returns (uint256 gas) {
        gas = 21_000;
        for (uint256 i; i < data.length; ++i) {
            gas += data[i] == 0 ? 4 : 16;
        }
    }

    /// @dev Calls `to` with `data` as `from`, as its own transaction, and returns the gas net of the transaction's
    /// 21,000 and calldata.
    function _probe(address from, address to, bytes memory data) internal returns (uint256) {
        vm.prank(from);
        (bool ok,) = to.call(data);
        require(ok, "probe reverted");
        return vm.lastCallGas().gasTotalUsed - _txOverhead(data);
    }

    function _bundle(string memory name, ERC4337.PackedUserOperation memory op)
        internal
        returns (bool success)
    {
        ERC4337.PackedUserOperation[] memory ops = new ERC4337.PackedUserOperation[](1);
        ops[0] = op;
        vm.recordLogs();
        entryPoint.handleOps(ops, payable(BENEFICIARY));
        uint256 bundle = vm.lastCallGas().gasTotalUsed;
        Vm.Log[] memory logs = vm.getRecordedLogs();
        uint256 actual;
        for (uint256 i; i < logs.length; ++i) {
            if (logs[i].topics[0] == USER_OP_EVENT) {
                (, success,, actual) = abi.decode(logs[i].data, (uint256, bool, uint256, uint256));
            }
        }
        if (!success) return false;
        vm.snapshotValue(GROUP, string.concat(name, ".bundle"), bundle);
        vm.snapshotValue(GROUP, string.concat(name, ".actual"), actual);
    }

    function _measure(
        string memory name,
        SmartSessionMode mode,
        Session memory session,
        bytes memory callData
    ) internal {
        ERC4337.PackedUserOperation memory op = _signed(mode, session, callData, 2_000_000);
        bytes32 hash = userOpHash(op);
        uint256 snapshot = vm.snapshotState();
        vm.snapshotValue(
            GROUP,
            string.concat(name, ".validation"),
            _probe(
                address(entryPoint),
                smartAccount,
                abi.encodeCall(IKernelGas.validateUserOp, (op, hash, 0))
            )
        );
        uint256 execution = _probe(
            address(entryPoint), smartAccount, abi.encodeCall(IKernelGas.executeUserOp, (op, hash))
        );
        vm.snapshotValue(GROUP, string.concat(name, ".execution"), execution);
        vm.revertToState(snapshot);

        // The measured execution plus the EntryPoint's inner call overhead, raised until the operation succeeds.
        for (uint256 callGas = execution + 15_000; callGas < execution + 75_000; callGas += 10_000) {
            snapshot = vm.snapshotState();
            if (_bundle(name, _signed(mode, session, callData, callGas))) return;
            vm.revertToState(snapshot);
        }
        revert("the operation never succeeded");
    }

    function _enable(Session memory session, bytes memory callData) internal {
        handleOp(_signed(SmartSessionMode.ENABLE, session, callData, 2_000_000));
    }

    function _owner(string memory name, address to, bytes memory data) internal {
        vm.snapshotValue(GROUP, name, _probe(smartAccount, to, data));
    }

    // -----------------------------------------------------------------------------------------------------------------
    // ENABLE and USE
    // -----------------------------------------------------------------------------------------------------------------

    function test_gas_enable_transfer1() public {
        _measure("enable_transfer1", SmartSessionMode.ENABLE, _transfer1(), _transferCall(1e6));
    }

    function test_gas_enable_transfer3() public {
        _measure("enable_transfer3", SmartSessionMode.ENABLE, _transfer3(), _transferCall(1e6));
    }

    function test_gas_enable_swap5() public {
        _measure("enable_swap5", SmartSessionMode.ENABLE, _swap5(), _approveSwapBatch());
    }

    function test_gas_enable_swap6() public {
        _measure("enable_swap6", SmartSessionMode.ENABLE, _swap6(), _approveSwapBatch());
    }

    function test_gas_enable_native() public {
        _measure("enable_native", SmartSessionMode.ENABLE, _native(), _nativeCall());
    }

    function test_gas_use_transfer1() public {
        _enable(_transfer1(), _transferCall(1e6));
        _measure("use_transfer1", SmartSessionMode.USE, _transfer1(), _transferCall(2e6));
    }

    function test_gas_use_transfer3() public {
        _enable(_transfer3(), _transferCall(1e6));
        _measure("use_transfer3", SmartSessionMode.USE, _transfer3(), _transferCall(2e6));
    }

    function test_gas_use_transfer3Batch3() public {
        _enable(_transfer3(), _transferCall(1e6));
        _measure("use_transfer3_batch3", SmartSessionMode.USE, _transfer3(), _transferBatch3());
    }

    function test_gas_use_swap5() public {
        _enable(_swap5(), _approveSwapBatch());
        _measure("use_swap5", SmartSessionMode.USE, _swap5(), _approveSwapBatch());
    }

    function test_gas_use_swap6() public {
        _enable(_swap6(), _approveSwapBatch());
        _measure("use_swap6", SmartSessionMode.USE, _swap6(), _approveSwapBatch());
    }

    function test_gas_use_native() public {
        _enable(_native(), _nativeCall());
        _measure("use_native", SmartSessionMode.USE, _native(), _nativeCall());
    }

    function test_gas_use_fallback() public {
        _enable(_fallback(), _transferCall(1e6));
        _measure("use_fallback", SmartSessionMode.USE, _fallback(), _transferCall(2e6));
    }

    // -----------------------------------------------------------------------------------------------------------------
    // Session signers and paymasters
    // -----------------------------------------------------------------------------------------------------------------

    function test_gas_use_transfer3Ecdsa2Of3() public {
        signerKind = SignerKind.Ecdsa2Of3;
        _enable(_transfer3(), _transferCall(1e6));
        _measure("use_transfer3_ecdsa2of3", SmartSessionMode.USE, _transfer3(), _transferCall(2e6));
    }

    function test_gas_enable_transfer3Ecdsa2Of3() public {
        signerKind = SignerKind.Ecdsa2Of3;
        _measure(
            "enable_transfer3_ecdsa2of3", SmartSessionMode.ENABLE, _transfer3(), _transferCall(2e6)
        );
    }

    function test_gas_use_transfer3WebAuthnSolidity() public {
        signerKind = SignerKind.WebAuthnSolidity;
        _enable(_transfer3(), _transferCall(1e6));
        _measure("use_transfer3_webauthn", SmartSessionMode.USE, _transfer3(), _transferCall(2e6));
    }

    /// The precompile path with a stand-in that answers "valid": the validator's own cost, without the precompile's
    /// 3,450 (RIP-7212) or 6,900 (EIP-7951).
    function test_gas_use_transfer3WebAuthnPrecompile() public {
        signerKind = SignerKind.WebAuthnPrecompile;
        vm.etch(address(0x100), address(new P256AlwaysValid()).code);
        _enable(_transfer3(), _transferCall(1e6));
        _measure(
            "use_transfer3_webauthn_precompile",
            SmartSessionMode.USE,
            _transfer3(),
            _transferCall(2e6)
        );
    }

    function test_gas_enable_transfer3WebAuthnSolidity() public {
        signerKind = SignerKind.WebAuthnSolidity;
        _measure(
            "enable_transfer3_webauthn", SmartSessionMode.ENABLE, _transfer3(), _transferCall(2e6)
        );
    }

    function test_gas_use_transfer3Sponsored() public {
        sponsored = true;
        _enable(_transfer3(), _transferCall(1e6));
        _measure("use_transfer3_sponsored", SmartSessionMode.USE, _transfer3(), _transferCall(2e6));
    }

    function test_gas_enable_transfer3Sponsored() public {
        sponsored = true;
        _measure(
            "enable_transfer3_sponsored", SmartSessionMode.ENABLE, _transfer3(), _transferCall(2e6)
        );
    }

    // -----------------------------------------------------------------------------------------------------------------
    // SessionHook with execution policies
    // -----------------------------------------------------------------------------------------------------------------

    function _hooked(uint256 count) internal returns (Session memory session) {
        SessionHook.ExecutionPolicyData[] memory list = new SessionHook.ExecutionPolicyData[](count);
        for (uint256 i; i < count; ++i) {
            list[i] = SessionHook.ExecutionPolicyData(
                address(new MockExecutionPolicy()), abi.encode(MockExecutionPolicy.Mode.Pass)
            );
        }
        session = _transfer3();
        session.salt = keccak256(abi.encode("hooked", count));
        session = session.withUserOpPolicy(address(sessionHook), abi.encode(list));
    }

    function _taggedTransfer(Session memory session, uint256 amount)
        internal
        view
        returns (bytes memory)
    {
        return abi.encodePacked(
            _transferCall(amount),
            sessionHook.tag(PermissionId.unwrap(smartSession.getPermissionId(session)))
        );
    }

    function test_gas_use_hook1ExecutionPolicy() public {
        Session memory session = _hooked(1);
        _enable(session, _taggedTransfer(session, 1e6));
        _measure("use_hook_1", SmartSessionMode.USE, session, _taggedTransfer(session, 2e6));
    }

    function test_gas_use_hook3ExecutionPolicies() public {
        Session memory session = _hooked(3);
        _enable(session, _taggedTransfer(session, 1e6));
        _measure("use_hook_3", SmartSessionMode.USE, session, _taggedTransfer(session, 2e6));
    }

    function test_gas_enable_hook1ExecutionPolicy() public {
        Session memory session = _hooked(1);
        _measure("enable_hook_1", SmartSessionMode.ENABLE, session, _taggedTransfer(session, 2e6));
    }

    // -----------------------------------------------------------------------------------------------------------------
    // The agent's first operation: deploy, install and ENABLE
    // -----------------------------------------------------------------------------------------------------------------

    function _kernelInitData(bool withSessions) internal view returns (bytes memory) {
        bytes[] memory initConfig = new bytes[](withSessions ? 1 : 0);
        if (withSessions) {
            initConfig[0] = abi.encodeCall(
                IKernelGas.installModule,
                (MODULE_TYPE_VALIDATOR, address(smartSession), _sessionsInstallData())
            );
        }
        return abi.encodeCall(
            IKernelGas.initialize,
            (
                bytes21(abi.encodePacked(uint8(1), ECDSA_VALIDATOR)),
                address(0),
                abi.encodePacked(owner),
                "",
                initConfig
            )
        );
    }

    function _sessionsInstallData() internal view returns (bytes memory) {
        return abi.encodePacked(
            address(sessionHook),
            abi.encode(
                bytes(""),
                abi.encodePacked(bytes1(0xff), abi.encode(address(smartSession))),
                abi.encodePacked(EXECUTE)
            )
        );
    }

    /// Deploys Kernel with Smart Sessions and SessionHook through `initCode` (Kernel's factory directly; the SDK goes
    /// through ZeroDev's FactoryStaker, one call hop more) and enables `_transfer3` in the same operation.
    function test_gas_firstOperation() public {
        bytes memory initData = _kernelInitData(true);
        bytes32 salt = bytes32(uint256(10));
        address account = IKernelFactoryGas(FACTORY).getAddress(initData, salt);
        vm.deal(account, 1 ether);
        usdc.mint(account, 1_000_000e6);
        smartAccount = account;
        Session memory session = _transfer3();

        ERC4337.PackedUserOperation memory op = _operation(account, _transferCall(1e6), 300_000);
        op.initCode = abi.encodePacked(
            FACTORY, abi.encodeCall(IKernelFactoryGas.createAccount, (initData, salt))
        );
        EnableSession memory enable;
        enable.hashesAndChainIds = new ChainDigest[](1);
        enable.hashesAndChainIds[0] = ChainDigest(
            uint64(block.chainid), sessionDigest(account, session, SmartSessionMode.ENABLE)
        );
        enable.sessionToEnable = session;
        // The account doesn't exist yet: sign Kernel's wrapping of the digest in the domain it will have.
        bytes32 domain = keccak256(
            abi.encode(
                keccak256(
                    "EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"
                ),
                keccak256("Kernel"),
                keccak256("0.3.3"),
                block.chainid,
                account
            )
        );
        bytes32 wrapped = keccak256(
            abi.encodePacked(
                hex"1901",
                domain,
                keccak256(
                    abi.encode(
                        keccak256("Kernel(bytes32 hash)"),
                        multichainDigest(enable.hashesAndChainIds)
                    )
                )
            )
        );
        enable.permissionEnableSig =
            abi.encodePacked(uint8(1), ECDSA_VALIDATOR, signRaw(ownerKey, wrapped));
        op.signature = encodeEnableSignature(
            SmartSessionMode.ENABLE,
            enable,
            _sessionSignature(userOpHash(op), smartSession.getPermissionId(session))
        );
        require(_bundle("first_operation", op), "the first operation failed");
    }

    // -----------------------------------------------------------------------------------------------------------------
    // ERC-1271 through a session
    // -----------------------------------------------------------------------------------------------------------------

    string internal constant PERMIT =
        "Permit(address owner,address spender,uint256 value,uint256 nonce,uint256 deadline)";
    bytes32 internal constant USDC_DOMAIN = keccak256("usdc domain separator");

    /// `session` with USDC's ERC-2612 permits allowed under SignaturePolicy: to the router up to 100 USDC with
    /// `withTypes`, any struct USDC verifies without.
    function _withPermit(Session memory session, bool withTypes)
        internal
        view
        returns (Session memory)
    {
        SignaturePolicy.FieldRule[] memory rules = new SignaturePolicy.FieldRule[](2);
        rules[0].condition = Conditions.Condition.Eq;
        rules[0].index = 1;
        rules[0].refs = new bytes32[](1);
        rules[0].refs[0] = bytes32(uint256(uint160(address(router))));
        rules[1].condition = Conditions.Condition.Lte;
        rules[1].index = 2;
        rules[1].refs = new bytes32[](1);
        rules[1].refs[0] = bytes32(uint256(100e6));
        bytes[] memory types = new bytes[](withTypes ? 1 : 0);
        if (withTypes) {
            types[0] =
                abi.encode(SignaturePolicy.TypedData(USDC_DOMAIN, keccak256(bytes(PERMIT)), rules));
        }
        address[] memory verifiers = new address[](1);
        verifiers[0] = address(usdc);
        return session.withERC7739Content(USDC_DOMAIN, PERMIT)
            .withERC1271Policy(
                address(signaturePolicy), abi.encode(SignaturePolicy.Config(verifiers, types))
            );
    }

    function _permitSession(bool withTypes) internal view returns (Session memory session) {
        session = _transfer3();
        session.salt = withTypes ? bytes32("permit typed") : bytes32("permit plain");
        session = _withPermit(session, withTypes);
    }

    function _erc1271(string memory name, Session memory session, bytes memory enableCall)
        internal
    {
        _enable(session, enableCall);
        ERC7739Signer.AppData memory permit = ERC7739Signer.typedData(
            USDC_DOMAIN,
            PERMIT,
            "Permit",
            abi.encode(
                keccak256(bytes(PERMIT)), smartAccount, address(router), 50e6, 0, T0 + 1 hours
            )
        );
        bytes memory signature = abi.encodePacked(
            uint8(1),
            address(smartSession),
            ERC7739Signer.sign(
                permit, smartAccount, smartSession.getPermissionId(session), sessionKey
            )
        );
        bytes memory data =
            abi.encodeCall(IKernelGas.isValidSignature, (ERC7739Signer.appHash(permit), signature));
        vm.prank(address(usdc));
        (bool ok, bytes memory result) = smartAccount.call(data);
        require(ok && bytes4(abi.decode(result, (bytes32))) == 0x1626ba7e, "ERC-1271 failed");
        vm.snapshotValue(GROUP, name, vm.lastCallGas().gasTotalUsed - _txOverhead(data));
    }

    function test_gas_erc1271_typedData() public {
        _erc1271("erc1271_typed_data", _permitSession(true), _transferCall(1e6));
    }

    function test_gas_erc1271_verifiersOnly() public {
        _erc1271("erc1271_verifiers_only", _permitSession(false), _transferCall(1e6));
    }

    function test_gas_erc1271_transfer1() public {
        _erc1271("erc1271_transfer1", _withPermit(_transfer1(), false), _transferCall(1e6));
    }

    function test_gas_erc1271_swap5() public {
        _erc1271("erc1271_swap5", _withPermit(_swap5(), false), _approveSwapBatch());
    }

    // -----------------------------------------------------------------------------------------------------------------
    // An integrator's session
    // -----------------------------------------------------------------------------------------------------------------

    function test_gas_enable_integrator() public {
        _measure("enable_integrator", SmartSessionMode.ENABLE, _integrator(), _transferCall(1e6));
    }

    function test_gas_use_integrator() public {
        _enable(_integrator(), _transferCall(1e6));
        _measure("use_integrator", SmartSessionMode.USE, _integrator(), _transferCall(2e6));
    }

    function test_gas_erc1271_integrator() public {
        _erc1271("erc1271_integrator", _integrator(), _transferCall(1e6));
    }

    function test_gas_owner_removeSessionIntegrator() public {
        _enable(_integrator(), _transferCall(1e6));
        _owner(
            "owner_remove_session_integrator",
            address(smartSession),
            abi.encodeCall(
                smartSession.removeSession, (smartSession.getPermissionId(_integrator()))
            )
        );
    }

    // -----------------------------------------------------------------------------------------------------------------
    // Owner paths: calls from the account, as Kernel's `execute` makes them
    // -----------------------------------------------------------------------------------------------------------------

    function test_gas_owner_enableSessions() public {
        Session[] memory sessions = new Session[](1);
        sessions[0] = _transfer3();
        _owner(
            "owner_enable_sessions_transfer3",
            address(smartSession),
            abi.encodeCall(smartSession.enableSessions, (sessions))
        );
    }

    function _ownerEnable(string memory name, Session memory session) internal {
        Session[] memory sessions = new Session[](1);
        sessions[0] = session;
        _owner(name, address(smartSession), abi.encodeCall(smartSession.enableSessions, (sessions)));
    }

    /// The owner enables `session` beforehand, unmeasured.
    function _enabledByOwner(Session memory session) internal {
        Session[] memory sessions = new Session[](1);
        sessions[0] = session;
        vm.prank(smartAccount);
        smartSession.enableSessions(sessions);
    }

    // Owner-direct ENABLE (`enableSessions` in the account's call) next to the in-op ENABLE paths: no enable signature
    // to check, no ERC-1271 of the owner, no ENABLE payload in calldata, no USE in the same operation.

    function test_gas_owner_enableSessionsTransfer1() public {
        _ownerEnable("owner_enable_sessions_transfer1", _transfer1());
    }

    function test_gas_owner_enableSessionsSwap5() public {
        _ownerEnable("owner_enable_sessions_swap5", _swap5());
    }

    function test_gas_owner_enableSessionsIntegrator() public {
        _ownerEnable("owner_enable_sessions_integrator", _integrator());
    }

    /// The first ENABLE of a content-addressed config writes its data contracts.
    function test_gas_owner_enableSessionsIntegratorSstore2First() public {
        _ownerEnable(
            "owner_enable_sessions_integrator_sstore2_first", _integratorSstore2("agent v1")
        );
    }

    /// A renewal with the same configs finds the data contracts and stores only their pointers.
    function test_gas_owner_enableSessionsIntegratorSstore2Second() public {
        _enabledByOwner(_integratorSstore2("agent v1"));
        _ownerEnable(
            "owner_enable_sessions_integrator_sstore2_second", _integratorSstore2("agent v2")
        );
    }

    /// The renewal enabled in its first operation (ERC-7562 allows it once the data contracts exist).
    function test_gas_enable_integratorSstore2Second() public {
        _enabledByOwner(_integratorSstore2("agent v1"));
        _measure(
            "enable_integrator_sstore2_second",
            SmartSessionMode.ENABLE,
            _integratorSstore2("agent v2"),
            _transferCall(1e6)
        );
    }

    function test_gas_use_integratorSstore2() public {
        _enabledByOwner(_integratorSstore2("agent v1"));
        _measure(
            "use_integrator_sstore2",
            SmartSessionMode.USE,
            _integratorSstore2("agent v1"),
            _transferCall(2e6)
        );
    }

    function test_gas_owner_enableActionPolicies() public {
        _enable(_transfer3(), _transferCall(1e6));
        Session memory extra = SessionBuilder.create(ISessionValidator(address(0)), "", 0)
            .withAction(address(usdc), APPROVE, address(allowPolicy), "");
        _owner(
            "owner_enable_action_policies",
            address(smartSession),
            abi.encodeCall(
                smartSession.enableActionPolicies,
                (smartSession.getPermissionId(_transfer3()), extra.actions)
            )
        );
    }

    function test_gas_owner_disableActionId() public {
        _enable(_transfer3(), _transferCall(1e6));
        _owner(
            "owner_disable_action_id",
            address(smartSession),
            abi.encodeCall(
                smartSession.disableActionId,
                (
                    smartSession.getPermissionId(_transfer3()),
                    ActionId.wrap(keccak256(abi.encodePacked(address(usdc), TRANSFER)))
                )
            )
        );
    }

    function test_gas_owner_disableUserOpPolicies() public {
        _enable(_transfer3(), _transferCall(1e6));
        address[] memory policies = new address[](1);
        policies[0] = address(spendPolicy);
        _owner(
            "owner_disable_user_op_policies",
            address(smartSession),
            abi.encodeCall(
                smartSession.disableUserOpPolicies,
                (smartSession.getPermissionId(_transfer3()), policies)
            )
        );
    }

    function test_gas_owner_revokeEnableSignature() public {
        _owner(
            "owner_revoke_enable_signature",
            address(smartSession),
            abi.encodeCall(
                smartSession.revokeEnableSignature, (smartSession.getPermissionId(_transfer3()))
            )
        );
    }

    function test_gas_owner_removeSessionTransfer3() public {
        _enable(_transfer3(), _transferCall(1e6));
        _owner(
            "owner_remove_session_transfer3",
            address(smartSession),
            abi.encodeCall(smartSession.removeSession, (smartSession.getPermissionId(_transfer3())))
        );
    }

    function test_gas_owner_removeSessionTransfer1() public {
        _enable(_transfer1(), _transferCall(1e6));
        _owner(
            "owner_remove_session_transfer1",
            address(smartSession),
            abi.encodeCall(smartSession.removeSession, (smartSession.getPermissionId(_transfer1())))
        );
    }

    function test_gas_owner_removeSessionSwap5() public {
        _enable(_swap5(), _approveSwapBatch());
        _owner(
            "owner_remove_session_swap5",
            address(smartSession),
            abi.encodeCall(smartSession.removeSession, (smartSession.getPermissionId(_swap5())))
        );
    }

    function test_gas_owner_removeSessionSwap6() public {
        _enable(_swap6(), _approveSwapBatch());
        _owner(
            "owner_remove_session_swap6",
            address(smartSession),
            abi.encodeCall(smartSession.removeSession, (smartSession.getPermissionId(_swap6())))
        );
    }

    function test_gas_owner_uninstall1Session() public {
        _enable(_transfer3(), _transferCall(1e6));
        _owner(
            "owner_uninstall_1_session",
            smartAccount,
            abi.encodeCall(IKernelGas.uninstallModule, (1, address(smartSession), ""))
        );
    }

    function test_gas_owner_uninstall3Sessions() public {
        _enable(_transfer3(), _transferCall(1e6));
        _enable(_swap6(), _approveSwapBatch());
        _enable(_native(), _nativeCall());
        _owner(
            "owner_uninstall_3_sessions",
            smartAccount,
            abi.encodeCall(IKernelGas.uninstallModule, (1, address(smartSession), ""))
        );
    }

    function test_gas_owner_installModule() public {
        address fresh =
            IKernelFactoryGas(FACTORY).createAccount(_kernelInitData(false), bytes32(uint256(7)));
        vm.snapshotValue(
            GROUP,
            "owner_install_module",
            _probe(
                fresh,
                fresh,
                abi.encodeCall(
                    IKernelGas.installModule,
                    (MODULE_TYPE_VALIDATOR, address(smartSession), _sessionsInstallData())
                )
            )
        );
    }

    function test_gas_owner_createAccount() public {
        vm.snapshotValue(
            GROUP,
            "create_account_with_sessions",
            _probe(
                address(this),
                FACTORY,
                abi.encodeCall(
                    IKernelFactoryGas.createAccount, (_kernelInitData(true), bytes32(uint256(9)))
                )
            )
        );
    }
}
