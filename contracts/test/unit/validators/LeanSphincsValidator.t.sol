// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {ERC4337} from "solady/accounts/ERC4337.sol";

import {LeanSphincsValidator} from "src/validators/LeanSphincsValidator.sol";
import {ILeanSphincsValidator} from "src/validators/interfaces/ILeanSphincsValidator.sol";

import {LeanSphincsVectors} from "../../utils/LeanSphincsVectors.sol";

/// @dev LeanSphincsValidator as an ERC-7579 validator: the key's lifecycle, user operations and ERC-1271, with the
/// fixture signatures of the SDK's signer.
contract LeanSphincsValidatorTest is LeanSphincsVectors {
    bytes32 internal constant DOMAIN_TYPEHASH = keccak256(
        "EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"
    );
    bytes32 internal constant REPLAY_SAFE_HASH_TYPEHASH =
        keccak256("ReplaySafeHash(address account,bytes32 hash)");

    ILeanSphincsValidator internal validator;
    address internal account = makeAddr("account");

    function setUp() public {
        validator = ILeanSphincsValidator(address(new LeanSphincsValidator()));
    }

    function _install(address who, bytes memory publicKey) internal {
        vm.prank(who);
        validator.onInstall(publicKey);
    }

    function _validate(address who, bytes memory signature, bytes32 userOpHash)
        internal
        returns (uint256)
    {
        ERC4337.PackedUserOperation memory op;
        op.sender = who;
        op.callData = hex"deadbeef";
        op.signature = signature;
        vm.prank(who);
        return validator.validateUserOp(op, userOpHash);
    }

    function _halves(bytes memory publicKey) internal pure returns (bytes32 seed, bytes32 root) {
        (seed, root) = _key(publicKey);
    }

    // ---------------------------------------------------------------------------------------------
    // Module and key lifecycle
    // ---------------------------------------------------------------------------------------------

    function test_isModuleType_validatorOnly() public view {
        assertTrue(validator.isModuleType(1));
        assertFalse(validator.isModuleType(0));
        assertFalse(validator.isModuleType(2));
        assertFalse(validator.isModuleType(7));
    }

    function test_install_setsTheKeyAndEmits(bytes32 first, bytes4 last) public {
        vm.assume(first != 0);
        bytes memory publicKey = abi.encodePacked(first, last);
        (bytes32 seed, bytes32 root) = _halves(publicKey);
        vm.expectEmit(address(validator));
        emit ILeanSphincsValidator.PublicKeySet(account, seed, root);
        _install(account, publicKey);
        assertEq(validator.publicKeyOf(account), publicKey);
        assertTrue(validator.isInitialized(account));
        assertFalse(validator.isInitialized(address(this)));
        assertEq(validator.publicKeyOf(address(this)), "");
    }

    function test_install_overwritesAnEarlierKey() public {
        _install(account, abi.encodePacked(keccak256("old"), bytes4(0x01020304)));
        bytes memory key = abi.encodePacked(keccak256("new"), bytes4(0x05060708));
        _install(account, key);
        assertEq(validator.publicKeyOf(account), key);
    }

    function test_install_refusesAZeroKeyOrAnotherLength() public {
        vm.startPrank(account);
        vm.expectRevert(ILeanSphincsValidator.InvalidPublicKey.selector);
        validator.onInstall(abi.encodePacked(bytes32(0), bytes4(0x01020304)));
        vm.expectRevert(ILeanSphincsValidator.InvalidPublicKey.selector);
        validator.onInstall(abi.encodePacked(keccak256("short")));
        vm.expectRevert(ILeanSphincsValidator.InvalidPublicKey.selector);
        validator.onInstall(abi.encodePacked(keccak256("long"), keccak256("long")));
        vm.stopPrank();
        assertFalse(validator.isInitialized(account));
    }

    function test_uninstall_forgetsTheKeyAndEmits() public {
        _install(account, abi.encodePacked(keccak256("key"), bytes4(0x01020304)));
        vm.expectEmit(address(validator));
        emit ILeanSphincsValidator.PublicKeySet(account, 0, 0);
        vm.prank(account);
        validator.onUninstall("");
        assertEq(validator.publicKeyOf(account), "");
        assertFalse(validator.isInitialized(account));
    }

    function test_setPublicKey_rotatesAnInstalledKey() public {
        bytes memory next = abi.encodePacked(keccak256("new"), bytes4(0x05060708));
        vm.prank(account);
        vm.expectRevert(
            abi.encodeWithSelector(ILeanSphincsValidator.NotInitialized.selector, account)
        );
        validator.setPublicKey(next);

        _install(account, abi.encodePacked(keccak256("old"), bytes4(0x01020304)));
        (bytes32 seed, bytes32 root) = _halves(next);
        vm.expectEmit(address(validator));
        emit ILeanSphincsValidator.PublicKeySet(account, seed, root);
        vm.prank(account);
        validator.setPublicKey(next);
        assertEq(validator.publicKeyOf(account), next);

        vm.prank(account);
        vm.expectRevert(ILeanSphincsValidator.InvalidPublicKey.selector);
        validator.setPublicKey(abi.encodePacked(bytes32(0), bytes4(0)));
    }

    function test_unknownSelector_reverts() public {
        (bool ok,) = address(validator).call(abi.encodeWithSignature("nonsense()"));
        assertFalse(ok);
    }

    // ---------------------------------------------------------------------------------------------
    // User operations
    // ---------------------------------------------------------------------------------------------

    function test_validateUserOp() public {
        (bytes32 userOpHash, bytes memory signature) = _fixture("userOp");
        bytes memory publicKey = _validatorKey();

        assertEq(_validate(account, signature, userOpHash), 1, "not installed");
        _install(account, publicKey);
        assertEq(_validate(account, signature, userOpHash), 0, "valid");
        assertEq(_validate(account, signature, ~userOpHash), 1, "another hash");
        assertEq(_validate(makeAddr("other"), signature, userOpHash), 1, "another account");

        bytes memory tampered = bytes.concat(signature);
        tampered[100] ^= 0x01;
        assertEq(_validate(account, tampered, userOpHash), 1, "a flipped bit");
        assertEq(_validate(account, bytes.concat(signature, hex"00"), userOpHash), 1, "a byte more");
        assertEq(_validate(account, hex"", userOpHash), 1, "empty");

        vm.prank(account);
        validator.setPublicKey(abi.encodePacked(keccak256("other key"), bytes4(0x01020304)));
        assertEq(_validate(account, signature, userOpHash), 1, "rotated away");
    }

    function testFuzz_validateUserOp_refusesRandomSignatures(bytes32 seed, bytes32 userOpHash)
        public
    {
        _install(account, _validatorKey());
        bytes memory signature = new bytes(SIGNATURE_LENGTH);
        for (uint256 i; i < SIGNATURE_LENGTH; i += 32) {
            bytes32 word = keccak256(abi.encode(seed, i));
            for (uint256 j; j < 32 && i + j < SIGNATURE_LENGTH; ++j) {
                signature[i + j] = word[j];
            }
        }
        assertEq(_validate(account, signature, userOpHash), 1);
    }

    // ---------------------------------------------------------------------------------------------
    // ERC-1271
    // ---------------------------------------------------------------------------------------------

    function test_replaySafeHash_isTheEip712Digest(address who, bytes32 hash) public view {
        bytes32 domainSeparator = keccak256(
            abi.encode(
                DOMAIN_TYPEHASH,
                keccak256("LeanSphincsValidator"),
                keccak256("1"),
                block.chainid,
                address(validator)
            )
        );
        bytes32 structHash = keccak256(abi.encode(REPLAY_SAFE_HASH_TYPEHASH, who, hash));
        assertEq(
            validator.replaySafeHash(who, hash),
            keccak256(abi.encodePacked("\x19\x01", domainSeparator, structHash))
        );
    }

    function test_isValidSignatureWithSender() public {
        bytes32 hash = keccak256("a message");
        address app = makeAddr("app");
        (bytes32 replaySafe, bytes memory replaySafeSignature) = _fixture("replaySafe");
        assertEq(
            replaySafe,
            validator.replaySafeHash(account, hash),
            "regenerate the fixture `replaySafe`"
        );
        (bytes32 bare, bytes memory bareSignature) = _fixture("bare");
        assertEq(bare, hash, "regenerate the fixture `bare`");
        _install(account, _validatorKey());

        vm.startPrank(account);
        assertEq(
            validator.isValidSignatureWithSender(app, hash, replaySafeSignature), bytes4(0x1626ba7e)
        );
        assertEq(
            validator.isValidSignatureWithSender(account, hash, bareSignature), bytes4(0x1626ba7e)
        );
        // The bare hash only when the account asks for itself; the replay-safe digest never for itself.
        assertEq(validator.isValidSignatureWithSender(app, hash, bareSignature), bytes4(0xffffffff));
        assertEq(
            validator.isValidSignatureWithSender(account, hash, replaySafeSignature),
            bytes4(0xffffffff)
        );
        assertEq(
            validator.isValidSignatureWithSender(app, ~hash, replaySafeSignature),
            bytes4(0xffffffff)
        );
        assertEq(validator.isValidSignatureWithSender(app, hash, ""), bytes4(0xffffffff));
        vm.stopPrank();

        vm.prank(makeAddr("other"));
        assertEq(
            validator.isValidSignatureWithSender(app, hash, replaySafeSignature), bytes4(0xffffffff)
        );
    }
}
