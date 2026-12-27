// SPDX-License-Identifier: MIT

// Shared setup for the DocumentRegistry tests: a fresh registry, the
// accounts used in every test, and helpers that sign and register a document.
pragma solidity 0.8.28;

import {Test} from "forge-std/Test.sol";
import {DocumentRegistry} from "../src/DocumentRegistry.sol";

abstract contract RegistryTestBase is Test {
    DocumentRegistry internal registry;

    address internal testator = makeAddr("testator");
    address internal stranger = makeAddr("stranger");
    address internal firstWitness;
    address internal secondWitness;
    uint256 internal firstWitnessKey;
    uint256 internal secondWitnessKey;

    bytes32 internal constant COMMITMENT = keccak256("first document");
    bytes32 internal constant NEW_COMMITMENT = keccak256("second document");
    bytes32 internal constant NO_SUPERSEDES = bytes32(0);

    // A realistic block time, so a stored timestamp of zero would be noticed.
    uint256 internal constant NOW = 1_800_000_000;
    uint256 internal constant DEADLINE = NOW + 1 days;

    function setUp() public {
        registry = new DocumentRegistry();
        vm.warp(NOW);
        (firstWitness, firstWitnessKey) = makeAddrAndKey("firstWitness");
        (secondWitness, secondWitnessKey) = makeAddrAndKey("secondWitness");
    }

    function registerAs(address sender, bytes32 commitment, bytes32 supersedes) internal {
        address[2] memory witnesses = [firstWitness, secondWitness];
        bytes[2] memory signatures = signAsBothWitnesses(commitment, sender, DEADLINE);

        vm.prank(sender);
        registry.register(commitment, supersedes, DEADLINE, witnesses, signatures);
    }

    function signAsBothWitnesses(bytes32 commitment, address sender, uint256 deadline)
        internal
        view
        returns (bytes[2] memory)
    {
        bytes32 digest = attestationDigest(commitment, sender, deadline);
        return [sign(firstWitnessKey, digest), sign(secondWitnessKey, digest)];
    }

    function sign(uint256 privateKey, bytes32 digest) internal pure returns (bytes memory) {
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(privateKey, digest);
        return abi.encodePacked(r, s, v);
    }

    // Built from the EIP-712 specification instead of from the contract, so that
    // a mistake in the contract's typed data makes the tests fail.
    function attestationDigest(bytes32 commitment, address sender, uint256 deadline) internal view returns (bytes32) {
        // Step 1: hash the domain, which ties the signature to one chain and contract.
        bytes32 domainSeparator = keccak256(
            abi.encode(
                keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
                keccak256("DocumentRegistry"),
                keccak256("1"),
                block.chainid,
                address(registry)
            )
        );
        // Step 2: hash the message type together with its values.
        bytes32 structHash = keccak256(
            abi.encode(
                keccak256("Attestation(bytes32 commitment,address testator,uint256 deadline)"),
                commitment,
                sender,
                deadline
            )
        );
        // Step 3: combine both behind the fixed EIP-712 prefix 0x1901.
        return keccak256(abi.encodePacked(hex"1901", domainSeparator, structHash));
    }

    // Registers with otherwise valid values, so only the signatures can cause the revert.
    function expectInvalidSignature(bytes[2] memory signatures) internal {
        vm.expectRevert(DocumentRegistry.InvalidSignature.selector);
        vm.prank(testator);
        registry.register(COMMITMENT, NO_SUPERSEDES, DEADLINE, [firstWitness, secondWitness], signatures);
    }
}
