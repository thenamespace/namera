// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {ERC4337} from "solady/accounts/ERC4337.sol";

import {LeanSphincsValidator} from "src/validators/LeanSphincsValidator.sol";
import {ILeanSphincsValidator} from "src/validators/interfaces/ILeanSphincsValidator.sol";

import {AccountFixtures} from "../utils/AccountFixtures.sol";
import {IERC5267} from "../utils/ERC7739Signer.sol";
import {EntryPointFixture, IEntryPoint} from "../utils/EntryPoint.sol";
import {LeanSphincsVectors} from "../utils/LeanSphincsVectors.sol";

interface IKernelFactoryLeanSphincs {
    function createAccount(bytes calldata data, bytes32 salt) external payable returns (address);
}

interface IKernelLeanSphincs {
    function initialize(
        bytes21 rootValidator,
        address hook,
        bytes calldata validatorData,
        bytes calldata hookData,
        bytes[] calldata initConfig
    ) external;

    function execute(bytes32 mode, bytes calldata executionCalldata) external payable;

    function isValidSignature(bytes32 hash, bytes calldata signature) external view returns (bytes4);
}

/// @notice LeanSphincsValidator as the root validator of a real Kernel 3.3 account (Base Sepolia's deployed bytecode):
/// owner operations through EntryPoint v0.7's `handleOps`, and the account's ERC-1271. The signatures are fixtures of
/// the SDK's signer over the hashes this setup produces; each test checks the hash it signs against the fixture's.
contract LeanSphincsKernelTest is LeanSphincsVectors {
    address internal constant FACTORY = 0x2577507b78c2008Ff367261CB6285d44ba5eF2E9;
    bytes32 internal constant SINGLE_CALL = bytes32(0);

    IEntryPoint internal entryPoint = EntryPointFixture.ENTRY_POINT;
    ILeanSphincsValidator internal validator;
    address internal account;
    address internal recipient = makeAddr("recipient");

    function setUp() public {
        AccountFixtures.install(AccountFixtures.BASE_SEPOLIA);
        validator = ILeanSphincsValidator(address(new LeanSphincsValidator()));

        bytes memory initData = abi.encodeCall(
            IKernelLeanSphincs.initialize,
            (
                bytes21(abi.encodePacked(uint8(1), address(validator))),
                address(0),
                _validatorKey(),
                "",
                new bytes[](0)
            )
        );
        account = IKernelFactoryLeanSphincs(FACTORY).createAccount(initData, bytes32(0));
        vm.deal(account, 10 ether);
    }

    /// An operation sending `value` to the recipient, signed (or not) for its hash.
    function _operation(uint256 value)
        internal
        view
        returns (ERC4337.PackedUserOperation memory op)
    {
        op.sender = account;
        op.nonce = entryPoint.getNonce(account, 0);
        op.callData = abi.encodeCall(
            IKernelLeanSphincs.execute, (SINGLE_CALL, abi.encodePacked(recipient, value, bytes("")))
        );
        op.accountGasLimits = bytes32((uint256(500_000) << 128) | 100_000);
        op.preVerificationGas = 100_000;
        op.gasFees = bytes32((uint256(1 gwei) << 128) | 1 gwei);
    }

    /// The fixture `name`, which must sign `hash`.
    function _signed(string memory name, bytes32 hash)
        internal
        view
        returns (bytes memory signature)
    {
        bytes32 signed;
        (signed, signature) = _fixture(name);
        assertEq(signed, hash, string.concat("regenerate the fixture `", name, "`"));
    }

    function _handle(ERC4337.PackedUserOperation memory op) internal {
        ERC4337.PackedUserOperation[] memory ops = new ERC4337.PackedUserOperation[](1);
        ops[0] = op;
        entryPoint.handleOps(ops, payable(makeAddr("beneficiary")));
    }

    function test_install_asTheRootValidator() public view {
        assertEq(validator.publicKeyOf(account), _validatorKey());
        assertTrue(validator.isInitialized(account));
    }

    function test_ownerOperation_throughTheEntryPoint() public {
        ERC4337.PackedUserOperation memory op = _operation(1 ether);
        op.signature = _signed("kernelOperation", entryPoint.getUserOpHash(op));
        _handle(op);
        assertEq(recipient.balance, 1 ether);
        assertEq(entryPoint.getNonce(account, 0), 1);
    }

    function test_ownerOperation_refusesAnotherOperationsSignature() public {
        ERC4337.PackedUserOperation memory op = _operation(2 ether);
        op.signature = _signed("kernelOperation", entryPoint.getUserOpHash(_operation(1 ether)));
        vm.expectRevert(
            abi.encodeWithSignature("FailedOp(uint256,string)", 0, "AA24 signature error")
        );
        _handle(op);
    }

    function test_erc1271_throughTheAccount() public {
        bytes32 digest = keccak256("a document");
        (
            ,
            string memory name,
            string memory version,
            uint256 chainId,
            address verifyingContract,,
        ) = IERC5267(account).eip712Domain();
        bytes32 wrapped = keccak256(
            abi.encodePacked(
                hex"1901",
                keccak256(
                    abi.encode(
                        keccak256(
                            "EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"
                        ),
                        keccak256(bytes(name)),
                        keccak256(bytes(version)),
                        chainId,
                        verifyingContract
                    )
                ),
                keccak256(abi.encode(keccak256("Kernel(bytes32 hash)"), digest))
            )
        );
        // An app asks: the owner signs the replay-safe hash of Kernel's wrapped digest, bound to this account.
        bytes memory signature =
            _signed("kernelErc1271", validator.replaySafeHash(account, wrapped));
        bytes memory kernelSignature = abi.encodePacked(uint8(1), address(validator), signature);
        assertEq(
            IKernelLeanSphincs(account).isValidSignature(digest, kernelSignature),
            bytes4(0x1626ba7e)
        );
        assertEq(
            IKernelLeanSphincs(account).isValidSignature(~digest, kernelSignature),
            bytes4(0xffffffff)
        );
    }
}
