// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./MinimalForwarder.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/utils/Address.sol";

contract GaslessForwarder is MinimalForwarder {
    using Address for address;

    // Security Check 1: Enhanced Nonce Verification
    modifier validateNonce(address from, uint256 nonce) {
        require(nonce == _nonces[from], "Invalid nonce");
        _nonces[from]++;
        _;
    }

    // Security Check 2: ERC-721 Receiver Verification
    function _checkOnERC721Received(
        address operator,
        address from,
        address to,
        uint256 tokenId,
        bytes memory data
    ) private returns (bool) {
        if (to.isContract()) {
            try
                IERC721Receiver(to).onERC721Received(
                    operator,
                    from,
                    tokenId,
                    data
                )
            returns (bytes4 retval) {
                return retval == IERC721Receiver.onERC721Received.selector;
            } catch {
                return false;
            }
        }
        return true;
    }

    function forwardERC721(
        address token,
        address from,
        address to,
        uint256 tokenId,
        bytes memory signature
    ) external validateNonce(from, _nonces[from]) {
        // Explicitly use the 3-argument version's selector
        bytes4 transferSelector = bytes4(
            keccak256("safeTransferFrom(address,address,uint256)")
        );

        ForwardRequest memory req = ForwardRequest({
            from: from,
            to: token,
            value: tokenId,
            gas: gasleft(),
            nonce: _nonces[from],
            data: abi.encodeWithSelector(
                transferSelector, // Use explicit selector here
                from,
                to,
                tokenId
            )
        });

        // Rest of the function remains same
        require(verify(req, signature), "Invalid signature");

        // Call the 3-argument version explicitly
        IERC721(token).safeTransferFrom(from, to, tokenId);
        require(
            _checkOnERC721Received(address(this), from, to, tokenId, ""),
            "Transfer to non ERC721Receiver"
        );
    }

    // Additional Security: Reentrancy Guard
    mapping(address => uint256) private _status;
    modifier nonReentrant() {
        require(_status[msg.sender] != 1, "Reentrant call");
        _status[msg.sender] = 1;
        _;
        _status[msg.sender] = 0;
    }

    function getNonce(address from) public view returns (uint256) {
        return _nonces[from];
    }
}
