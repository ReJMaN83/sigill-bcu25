// SPDX-License-Identifier: MIT

// Deploys DocumentRegistry to Base Sepolia, the only network this project uses.
pragma solidity 0.8.28;

import {Script} from "forge-std/Script.sol";
import {DocumentRegistry} from "../src/DocumentRegistry.sol";

contract Deploy is Script {
    uint256 private constant BASE_SEPOLIA_CHAIN_ID = 84532;

    function run() external returns (DocumentRegistry registry) {
        require(block.chainid == BASE_SEPOLIA_CHAIN_ID, "Not Base Sepolia");

        vm.broadcast();
        registry = new DocumentRegistry();
    }
}
