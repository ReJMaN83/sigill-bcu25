// SPDX-License-Identifier: MIT

// Tests for the witness signatures: only signatures over exactly this attestation are accepted.
pragma solidity 0.8.28;

import {DocumentRegistry} from "../src/DocumentRegistry.sol";
import {ContractWallet} from "./ContractWallet.sol";
import {RegistryTestBase} from "./RegistryTestBase.sol";

contract AttestationTest is RegistryTestBase {
    function test_Register_AcceptsValidSignatures() public {
        registerAs(testator, COMMITMENT, NO_SUPERSEDES);

        assertEq(uint256(registry.getRecord(COMMITMENT).status), uint256(DocumentRegistry.Status.Active));
    }

    function test_Register_AcceptsContractWalletWitness() public {
        ContractWallet wallet = new ContractWallet(firstWitness);
        bytes[2] memory signatures = signAsBothWitnesses(COMMITMENT, testator, DEADLINE);

        vm.prank(testator);
        registry.register(COMMITMENT, NO_SUPERSEDES, DEADLINE, [address(wallet), secondWitness], signatures);

        assertEq(registry.getRecord(COMMITMENT).witnesses[0], address(wallet));
    }

    function test_RevertWhen_ContractWalletRejectsSignature() public {
        ContractWallet wallet = new ContractWallet(stranger);
        bytes[2] memory signatures = signAsBothWitnesses(COMMITMENT, testator, DEADLINE);

        vm.expectRevert(DocumentRegistry.InvalidSignature.selector);
        vm.prank(testator);
        registry.register(COMMITMENT, NO_SUPERSEDES, DEADLINE, [address(wallet), secondWitness], signatures);
    }

    function test_RevertWhen_FirstSignatureIsMalformed() public {
        bytes[2] memory signatures = signAsBothWitnesses(COMMITMENT, testator, DEADLINE);
        signatures[0] = "";

        expectInvalidSignature(signatures);
    }

    function test_RevertWhen_SecondSignatureIsMalformed() public {
        bytes[2] memory signatures = signAsBothWitnesses(COMMITMENT, testator, DEADLINE);
        signatures[1] = "";

        expectInvalidSignature(signatures);
    }

    function test_RevertWhen_SignedForAnotherTestator() public {
        expectInvalidSignature(signAsBothWitnesses(COMMITMENT, stranger, DEADLINE));
    }

    function test_RevertWhen_SignedForAnotherCommitment() public {
        expectInvalidSignature(signAsBothWitnesses(NEW_COMMITMENT, testator, DEADLINE));
    }

    function test_RevertWhen_SignedForAnotherDeadline() public {
        expectInvalidSignature(signAsBothWitnesses(COMMITMENT, testator, DEADLINE + 1));
    }

    function test_RevertWhen_SignaturesAreInWrongOrder() public {
        bytes[2] memory signatures = signAsBothWitnesses(COMMITMENT, testator, DEADLINE);

        expectInvalidSignature([signatures[1], signatures[0]]);
    }

    function test_RevertWhen_SignedForAnotherChain() public {
        bytes[2] memory signatures = signAsBothWitnesses(COMMITMENT, testator, DEADLINE);
        vm.chainId(block.chainid + 1);

        expectInvalidSignature(signatures);
    }

    function test_RevertWhen_SignedForAnotherContract() public {
        bytes[2] memory signatures = signAsBothWitnesses(COMMITMENT, testator, DEADLINE);
        registry = new DocumentRegistry();

        expectInvalidSignature(signatures);
    }
}
