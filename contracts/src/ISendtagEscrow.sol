// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface ISendtagEscrow {
    enum SaleType { FixedPrice, Auction, Offer }

    event DepositForBuy(bytes32 indexed listingId, address buyer, uint256 amount, address paymentToken);
    event ReleaseToSeller(bytes32 indexed saleId, address seller, uint256 amount, uint256 fee);
    event RefundBuyer(bytes32 indexed saleId, address buyer, uint256 amount);

    function depositForBuy(bytes32 listingId, uint256 amount, address paymentToken, address seller)
        external
        returns (bytes32 saleId);
    function releaseToSeller(bytes32 saleId, SaleType saleType) external;
    function refundBuyer(bytes32 saleId) external;
}
