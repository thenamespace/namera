// SPDX-License-Identifier: Apache-2.0
pragma solidity 0.8.38;

import {EnableSession, PermissionId, SmartSessionMode} from "../DataTypes.sol";

/// @notice Decoding of `userOp.signature`.
library EncodeLib {
    /// @dev Splits `userOp.signature` into the mode, the permission id (USE mode only) and the rest.
    function unpackMode(bytes calldata packed)
        internal
        pure
        returns (SmartSessionMode mode, PermissionId permissionId, bytes calldata data)
    {
        mode = SmartSessionMode(uint8(bytes1(packed[:1])));
        if (mode.isEnableMode()) {
            data = packed[1:];
        } else {
            permissionId = PermissionId.wrap(bytes32(packed[1:33]));
            data = packed[33:];
        }
    }

    /// @dev Decodes `abi.encode(EnableSession, bytes signature)`. The payload is uncompressed: FastLZ decompression
    /// would cost 61–105k gas, more than the L1 calldata it saves, and OP Stack and Arbitrum price the compressed
    /// transaction anyway.
    function decodeEnable(bytes calldata packed)
        internal
        pure
        returns (EnableSession memory enableData, bytes memory signature)
    {
        (enableData, signature) = abi.decode(packed, (EnableSession, bytes));
    }
}
