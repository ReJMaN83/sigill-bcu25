// SPDX-License-Identifier: MIT

// Tests for register with supersedes set: the old record is marked as
// superseded and linked to the new one, and only its owner can replace it
// while it is active.
pragma solidity 0.8.28;

import {DocumentRegistry} from "../src/DocumentRegistry.sol";
import {RegistryTestBase} from "./RegistryTestBase.sol";

contract SupersedeTest is RegistryTestBase {
    function test_Supersede_MarksOldRecordAndLinksBoth() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);
        registerAs(testator, NEW_COMMITMENT, COMMITMENT);

        DocumentRegistry.Record memory oldRecord = registry.getRecord(COMMITMENT);
        assertEq(uint256(oldRecord.status), uint256(DocumentRegistry.Status.Superseded));
        assertEq(oldRecord.supersededBy, NEW_COMMITMENT);

        DocumentRegistry.Record memory newRecord = registry.getRecord(NEW_COMMITMENT);
        assertEq(uint256(newRecord.status), uint256(DocumentRegistry.Status.Active));
        assertEq(newRecord.supersedes, COMMITMENT);
    }

    function test_Supersede_EmitsDocumentSuperseded() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);

        vm.expectEmit(address(registry));
        emit DocumentRegistry.DocumentSuperseded(COMMITMENT, testator, NOW);

        registerAs(testator, NEW_COMMITMENT, COMMITMENT);
    }

    function test_RevertWhen_SupersededRecordNotFound() public {
        address[2] memory witnesses = [firstWitness, secondWitness];
        bytes[2] memory signatures;

        vm.expectRevert(DocumentRegistry.RecordNotActive.selector);
        vm.prank(testator);
        registry.register(NEW_COMMITMENT, COMMITMENT, DEADLINE, witnesses, signatures);
    }

    function test_RevertWhen_SupersededRecordIsRevoked() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);
        vm.prank(testator);
        registry.revoke(COMMITMENT);

        address[2] memory witnesses = [firstWitness, secondWitness];
        bytes[2] memory signatures;

        vm.expectRevert(DocumentRegistry.RecordNotActive.selector);
        vm.prank(testator);
        registry.register(NEW_COMMITMENT, COMMITMENT, DEADLINE, witnesses, signatures);
    }

    function test_RevertWhen_SupersedingAsNonOwner() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);

        address[2] memory witnesses = [firstWitness, secondWitness];
        bytes[2] memory signatures;

        vm.expectRevert(DocumentRegistry.NotRecordOwner.selector);
        vm.prank(stranger);
        registry.register(NEW_COMMITMENT, COMMITMENT, DEADLINE, witnesses, signatures);
    }
}
