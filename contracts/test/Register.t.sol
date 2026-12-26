// SPDX-License-Identifier: MIT

// Tests for register without supersedes: the stored record, the event and
// every revert reason that can be tested without signatures.
pragma solidity 0.8.28;

import {DocumentRegistry} from "../src/DocumentRegistry.sol";
import {RegistryTestBase} from "./RegistryTestBase.sol";

contract RegisterTest is RegistryTestBase {
    function test_Register_StoresRecord() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);

        DocumentRegistry.Record memory record = registry.getRecord(COMMITMENT);
        assertEq(record.owner, testator);
        assertEq(record.registeredAt, NOW);
        assertEq(record.witnesses[0], firstWitness);
        assertEq(record.witnesses[1], secondWitness);
        assertEq(uint256(record.status), uint256(DocumentRegistry.Status.Active));
        assertEq(record.supersedes, bytes32(0));
        assertEq(record.supersededBy, bytes32(0));
    }

    function test_Register_EmitsDocumentRegistered() public {
        vm.expectEmit(address(registry));
        emit DocumentRegistry.DocumentRegistered(COMMITMENT, testator, NOW);

        registerAs(testator, COMMITMENT, NO_SUPERSEDES);
    }

    function test_Register_AcceptsDeadlineEqualToBlockTime() public {
        address[2] memory witnesses = [firstWitness, secondWitness];
        bytes[2] memory signatures;

        vm.prank(testator);
        registry.register(COMMITMENT, NO_SUPERSEDES, NOW, witnesses, signatures);

        DocumentRegistry.Record memory record = registry.getRecord(COMMITMENT);
        assertEq(uint256(record.status), uint256(DocumentRegistry.Status.Active));
    }

    function test_RevertWhen_CommitmentAlreadyRegistered() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);

        address[2] memory witnesses = [firstWitness, secondWitness];
        bytes[2] memory signatures;

        vm.expectRevert(DocumentRegistry.CommitmentAlreadyRegistered.selector);
        vm.prank(stranger);
        registry.register(COMMITMENT, NO_SUPERSEDES, DEADLINE, witnesses, signatures);
    }

    function test_RevertWhen_DeadlineExpired() public {
        address[2] memory witnesses = [firstWitness, secondWitness];
        bytes[2] memory signatures;

        vm.expectRevert(DocumentRegistry.DeadlineExpired.selector);
        vm.prank(testator);
        registry.register(COMMITMENT, NO_SUPERSEDES, NOW - 1, witnesses, signatures);
    }

    function test_RevertWhen_WitnessesNotDistinct() public {
        address[2] memory witnesses = [firstWitness, firstWitness];
        bytes[2] memory signatures;

        vm.expectRevert(DocumentRegistry.WitnessesNotDistinct.selector);
        vm.prank(testator);
        registry.register(COMMITMENT, NO_SUPERSEDES, DEADLINE, witnesses, signatures);
    }

    function test_RevertWhen_FirstWitnessIsTestator() public {
        address[2] memory witnesses = [testator, secondWitness];
        bytes[2] memory signatures;

        vm.expectRevert(DocumentRegistry.WitnessIsTestator.selector);
        vm.prank(testator);
        registry.register(COMMITMENT, NO_SUPERSEDES, DEADLINE, witnesses, signatures);
    }

    function test_RevertWhen_SecondWitnessIsTestator() public {
        address[2] memory witnesses = [firstWitness, testator];
        bytes[2] memory signatures;

        vm.expectRevert(DocumentRegistry.WitnessIsTestator.selector);
        vm.prank(testator);
        registry.register(COMMITMENT, NO_SUPERSEDES, DEADLINE, witnesses, signatures);
    }
}
