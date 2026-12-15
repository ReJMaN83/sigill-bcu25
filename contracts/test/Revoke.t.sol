// SPDX-License-Identifier: MIT

// Tests for revoke and getRecord: only the owner can revoke, only while the
// record is active, and an unknown commitment reads as an empty record.
pragma solidity 0.8.28;

import {DocumentRegistry} from "../src/DocumentRegistry.sol";
import {RegistryTestBase} from "./RegistryTestBase.sol";

contract RevokeTest is RegistryTestBase {
    function test_Revoke_SetsStatusToRevoked() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);

        vm.prank(testator);
        registry.revoke(COMMITMENT);

        DocumentRegistry.Record memory record = registry.getRecord(COMMITMENT);
        assertEq(uint256(record.status), uint256(DocumentRegistry.Status.Revoked));
    }

    function test_Revoke_EmitsDocumentRevoked() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);

        vm.expectEmit(address(registry));
        emit DocumentRegistry.DocumentRevoked(COMMITMENT, testator, NOW);

        vm.prank(testator);
        registry.revoke(COMMITMENT);
    }

    function test_RevertWhen_RevokingAsNonOwner() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);

        vm.expectRevert(DocumentRegistry.NotRecordOwner.selector);
        vm.prank(stranger);
        registry.revoke(COMMITMENT);
    }

    function test_RevertWhen_RevokingUnknownCommitment() public {
        vm.expectRevert(DocumentRegistry.RecordNotActive.selector);
        vm.prank(testator);
        registry.revoke(COMMITMENT);
    }

    function test_RevertWhen_RevokingTwice() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);
        vm.prank(testator);
        registry.revoke(COMMITMENT);

        vm.expectRevert(DocumentRegistry.RecordNotActive.selector);
        vm.prank(testator);
        registry.revoke(COMMITMENT);
    }

    function test_RevertWhen_RevokingSupersededRecord() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);
        registerAs(testator, NEW_COMMITMENT, COMMITMENT);

        vm.expectRevert(DocumentRegistry.RecordNotActive.selector);
        vm.prank(testator);
        registry.revoke(COMMITMENT);
    }

    function test_GetRecord_ReturnsEmptyRecordWhenNotFound() public view {
        DocumentRegistry.Record memory record = registry.getRecord(COMMITMENT);

        assertEq(uint256(record.status), uint256(DocumentRegistry.Status.NotFound));
        assertEq(record.owner, address(0));
        assertEq(record.registeredAt, 0);
        assertEq(record.witnesses[0], address(0));
        assertEq(record.witnesses[1], address(0));
        assertEq(record.supersedes, bytes32(0));
        assertEq(record.supersededBy, bytes32(0));
    }
}
