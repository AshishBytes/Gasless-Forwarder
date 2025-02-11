// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/presets/ERC20PresetMinterPauser.sol";

contract TestToken is ERC20PresetMinterPauser {
    constructor(
        string memory name,
        string memory symbol,
        uint256 initialSupply
    ) ERC20PresetMinterPauser(name, symbol) {
        _mint(msg.sender, initialSupply);
    }
}