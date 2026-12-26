// SPDX-License-Identifier: MIT

// Tests that the deploy script deploys on Base Sepolia and refuses every other network.
pragma solidity 0.8.28;

import {Test} from "forge-std/Test.sol";
import {Deploy} from "../script/Deploy.s.sol";

contract DeployTest is Test {
    Deploy internal script = new Deploy();

    function test_Run_DeploysRegistryOnBaseSepolia() public {
        vm.chainId(84532);

        assertGt(address(script.run()).code.length, 0);
    }

    function test_RevertWhen_NotBaseSepolia() public {
        vm.chainId(8453);

        vm.expectRevert("Not Base Sepolia");
        script.run();
    }
}
