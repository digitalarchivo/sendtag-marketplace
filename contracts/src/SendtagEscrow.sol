// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ISendtagEscrow} from "./ISendtagEscrow.sol";
import {IERC20} from "forge-std/interfaces/IERC20.sol";

contract SendtagEscrow is ISendtagEscrow {
    struct Sale {
        bytes32 listingId;
        address seller;
        address buyer;
        uint256 amount;
        address paymentToken;
        SaleType saleType;
        bool released;
        bool refunded;
    }

    address public owner;
    address public treasury;
    uint16 public feeBps;

    uint256 private _nextSaleId;
    mapping(bytes32 => Sale) private _sales;

    modifier onlyOwner() {
        require(msg.sender == owner, "SendtagEscrow: not owner");
        _;
    }

    constructor(address treasury_, uint16 feeBps_) {
        owner = msg.sender;
        treasury = treasury_;
        feeBps = feeBps_;
        _nextSaleId = 1;
    }

    function depositForBuy(bytes32 listingId, uint256 amount, address paymentToken, address seller)
        external
        returns (bytes32 saleId)
    {
        saleId = bytes32(_nextSaleId++);
        _sales[saleId] = Sale({
            listingId: listingId,
            seller: seller,
            buyer: msg.sender,
            amount: amount,
            paymentToken: paymentToken,
            saleType: SaleType.FixedPrice,
            released: false,
            refunded: false
        });

        IERC20(paymentToken).transferFrom(msg.sender, address(this), amount);

        emit DepositForBuy(listingId, msg.sender, amount, paymentToken);
    }

    function releaseToSeller(bytes32 saleId, SaleType /* saleType */) external onlyOwner {
        Sale storage sale = _sales[saleId];
        require(!sale.released && !sale.refunded, "SendtagEscrow: sale already settled");
        require(sale.buyer != address(0), "SendtagEscrow: sale not found");

        sale.released = true;

        uint256 fee = (sale.amount * feeBps) / 10_000;
        uint256 sellerAmount = sale.amount - fee;

        IERC20(sale.paymentToken).transfer(sale.seller, sellerAmount);
        IERC20(sale.paymentToken).transfer(treasury, fee);

        emit ReleaseToSeller(saleId, sale.seller, sellerAmount, fee);
    }

    function refundBuyer(bytes32 saleId) external onlyOwner {
        Sale storage sale = _sales[saleId];
        require(!sale.released && !sale.refunded, "SendtagEscrow: sale already settled");
        require(sale.buyer != address(0), "SendtagEscrow: sale not found");

        sale.refunded = true;

        IERC20(sale.paymentToken).transfer(sale.buyer, sale.amount);

        emit RefundBuyer(saleId, sale.buyer, sale.amount);
    }
}
