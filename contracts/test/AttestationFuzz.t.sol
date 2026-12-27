// SPDX-License-Identifier: MIT

// Fuzz tests for the signature check: random attestations pass, random mismatches never do.
pragma solidity 0.8.28;

import {DocumentRegistry} from "../src/DocumentRegistry.sol";
import {RegistryTestBase} from "./RegistryTestBase.sol";

contract AttestationFuzzTest is RegistryTestBase {
    function testFuzz_Register_AcceptsAnyCorrectlySignedAttestation(
        bytes32 commitment,
        uint256 deadline,
        uint256 firstKey,
        uint256 secondKey
    ) public {
        deadline = bound(deadline, NOW, type(uint256).max);
        firstWitnessKey = boundPrivateKey(firstKey);
        secondWitnessKey = boundPrivateKey(secondKey);
        address[2] memory witnesses = [vm.addr(firstWitnessKey), vm.addr(secondWitnessKey)];
        vm.assume(witnesses[0] != witnesses[1]);
        bytes[2] memory signatures = signAsBothWitnesses(commitment, testator, deadline);

        vm.prank(testator);
        registry.register(commitment, NO_SUPERSEDES, deadline, witnesses, signatures);

        assertEq(registry.getRecord(commitment).witnesses[0], witnesses[0]);
        assertEq(registry.getRecord(commitment).witnesses[1], witnesses[1]);
    }

    function testFuzz_RevertWhen_SignedByAnotherKey(uint256 otherKey) public {
        otherKey = boundPrivateKey(otherKey);
        vm.assume(otherKey != secondWitnessKey);
        bytes[2] memory signatures = signAsBothWitnesses(COMMITMENT, testator, DEADLINE);
        signatures[1] = sign(otherKey, attestationDigest(COMMITMENT, testator, DEADLINE));

        expectInvalidSignature(signatures);
    }

    function testFuzz_RevertWhen_SignedValuesDiffer(bytes32 commitment, address sender, uint256 deadline) public {
        vm.assume(commitment != COMMITMENT || sender != testator || deadline != DEADLINE);

        expectInvalidSignature(signAsBothWitnesses(commitment, sender, deadline));
    }

    function testFuzz_RevertWhen_SignatureByteIsChanged(uint256 position, uint8 change) public {
        bytes[2] memory signatures = signAsBothWitnesses(COMMITMENT, testator, DEADLINE);
        position = bound(position, 0, signatures[0].length - 1);
        vm.assume(change != 0);
        signatures[0][position] ^= bytes1(change);

        expectInvalidSignature(signatures);
    }

    function testFuzz_RevertWhen_SignatureIsRandomBytes(bytes calldata signature) public {
        bytes[2] memory signatures = signAsBothWitnesses(COMMITMENT, testator, DEADLINE);
        signatures[0] = signature;

        expectInvalidSignature(signatures);
    }
}
