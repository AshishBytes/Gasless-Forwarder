// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./MinimalForwarder.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/utils/Address.sol";

contract GaslessForwarder is MinimalForwarder, IERC721Receiver {
    using Address for address;

    // Modifier for nonce validation
    modifier validateNonce(address from, uint256 nonce) {
        require(nonce == _nonces[from], "Invalid nonce");
        _;
    }

    // Implementation of IERC721Receiver's function
    function onERC721Received(
        address, // operator
        address, // from
        uint256, // tokenId
        bytes calldata // data
    ) external pure override returns (bytes4) {
        return this.onERC721Received.selector;
    }

    function forwardERC721(
        address token,
        address from,
        address to,
        uint256 tokenId,
        bytes memory signature
    ) external validateNonce(from, _nonces[from]) {
        bytes4 transferSelector = bytes4(
            keccak256("safeTransferFrom(address,address,uint256)")
        );
        // Use a fixed gas value that matches the frontend
        uint256 fixedGas = 100000;
        ForwardRequest memory req = ForwardRequest({
            from: from,
            to: token,
            value: tokenId, // using tokenId in the value field per design
            gas: fixedGas,
            nonce: _nonces[from],
            data: abi.encodeWithSelector(transferSelector, from, to, tokenId)
        });

        require(verify(req, signature), "Invalid signature");

        // Execute the transfer
        IERC721(token).safeTransferFrom(from, to, tokenId);
        require(
            _checkOnERC721Received(address(this), from, to, tokenId, ""),
            "Transfer to non ERC721Receiver"
        );
    }

    // Forward ERC20 using transferFrom, assuming user has approved the forwarder.
    function forwardERC20(
        address token,
        address from,
        address to,
        uint256 amount,
        bytes memory signature
    ) external validateNonce(from, _nonces[from]) {
        bytes4 transferFromSelector = IERC20(token).transferFrom.selector;

        // Use the same fixed gas value as in the frontend
        uint256 fixedGas = 100000;

        ForwardRequest memory req = ForwardRequest({
            from: from,
            to: token,
            value: amount,
            gas: fixedGas,
            nonce: _nonces[from],
            data: abi.encodeWithSelector(transferFromSelector, from, to, amount)
        });
        require(verify(req, signature), "Invalid signature");
        require(
            IERC20(token).transferFrom(from, to, amount),
            "ERC20 transfer failed"
        );
    }

    // Internal helper for ERC721 receiver check.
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
    function getNonce(address from) external view returns (uint256) {
        return _nonces[from];
    }
}
