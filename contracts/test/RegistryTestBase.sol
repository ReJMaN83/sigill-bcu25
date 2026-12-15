// SPDX-License-Identifier: MIT

// Shared setup for the DocumentRegistry tests: a fresh registry, the
// addresses used in every test and a helper that registers a document.
pragma solidity 0.8.28;

import {Test} from "forge-std/Test.sol";
import {DocumentRegistry} from "../src/DocumentRegistry.sol";

abstract contract RegistryTestBase is Test {
    DocumentRegistry internal registry;

    address internal testator = makeAddr("testator");
    address internal stranger = makeAddr("stranger");
    address internal firstWitness = makeAddr("firstWitness");
    address internal secondWitness = makeAddr("secondWitness");

    bytes32 internal constant COMMITMENT = keccak256("first document");
    bytes32 internal constant NEW_COMMITMENT = keccak256("second document");
    bytes32 internal constant NO_SUPERSEDES = bytes32(0);

    // A realistic block time, so a stored timestamp of zero would be noticed.
    uint256 internal constant NOW = 1_800_000_000;
    uint256 internal constant DEADLINE = NOW + 1 days;

    function setUp() public {
        registry = new DocumentRegistry();
        vm.warp(NOW);
    }

    function registerAs(address sender, bytes32 commitment, bytes32 supersedes) internal {
        address[2] memory witnesses = [firstWitness, secondWitness];
        // The signatures are empty because they are not verified yet.
        bytes[2] memory signatures;

        vm.prank(sender);
        registry.register(commitment, supersedes, DEADLINE, witnesses, signatures);
    }
}
