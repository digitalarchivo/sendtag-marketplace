// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {MockERC20} from "./MockERC20.sol";
import {SendtagEscrow} from "../src/SendtagEscrow.sol";
import {ISendtagEscrow} from "../src/ISendtagEscrow.sol";

contract SendtagEscrowTest is Test {
    SendtagEscrow public escrow;
    MockERC20 public paymentToken;

    address public treasury;
    address public seller;
    address public buyer;
    address public owner;

    bytes32 constant LISTING_ID = keccak256("listing-1");
    uint256 constant AMOUNT = 100e6; // 100 USDC (6 decimals)
    uint16 constant FEE_BPS = 250; // 2.5%

    function setUp() public {
        owner = address(this);
        treasury = makeAddr("treasury");
        seller = makeAddr("seller");
        buyer = makeAddr("buyer");

        paymentToken = new MockERC20("USD Coin", "USDC", 6);
        paymentToken.mint(buyer, AMOUNT * 10); // mint extra for multiple tests

        escrow = new SendtagEscrow(treasury, FEE_BPS);
    }

    function test_depositForBuy_storesSaleAndEmitsDepositForBuy() public {
        vm.startPrank(buyer);
        paymentToken.approve(address(escrow), AMOUNT);

        vm.expectEmit(true, true, true, true);
        emit ISendtagEscrow.DepositForBuy(LISTING_ID, buyer, AMOUNT, address(paymentToken));

        escrow.depositForBuy(LISTING_ID, AMOUNT, address(paymentToken), seller);

        vm.stopPrank();

        assertEq(paymentToken.balanceOf(address(escrow)), AMOUNT);
        assertEq(paymentToken.balanceOf(buyer), AMOUNT * 9); // 10x - 1x used
    }

    function test_releaseToSeller_sendsFundsToSellerAndTreasury() public {
        vm.prank(buyer);
        paymentToken.approve(address(escrow), AMOUNT);

        vm.prank(buyer);
        bytes32 saleId = escrow.depositForBuy(LISTING_ID, AMOUNT, address(paymentToken), seller);

        uint256 fee = (AMOUNT * FEE_BPS) / 10_000;
        uint256 sellerAmount = AMOUNT - fee;

        vm.expectEmit(true, true, true, true);
        emit ISendtagEscrow.ReleaseToSeller(saleId, seller, sellerAmount, fee);

        vm.prank(owner);
        escrow.releaseToSeller(saleId, ISendtagEscrow.SaleType.FixedPrice);

        assertEq(paymentToken.balanceOf(seller), sellerAmount);
        assertEq(paymentToken.balanceOf(treasury), fee);
        assertEq(paymentToken.balanceOf(address(escrow)), 0);
    }

    function test_refundBuyer_returnsFullAmountToBuyer() public {
        vm.prank(buyer);
        paymentToken.approve(address(escrow), AMOUNT);

        vm.prank(buyer);
        bytes32 saleId = escrow.depositForBuy(LISTING_ID, AMOUNT, address(paymentToken), seller);

        uint256 buyerBalanceBefore = paymentToken.balanceOf(buyer);

        vm.expectEmit(true, true, true, true);
        emit ISendtagEscrow.RefundBuyer(saleId, buyer, AMOUNT);

        vm.prank(owner);
        escrow.refundBuyer(saleId);

        assertEq(paymentToken.balanceOf(buyer), buyerBalanceBefore + AMOUNT);
        assertEq(paymentToken.balanceOf(address(escrow)), 0);
    }

    function test_releaseToSeller_revertsWhenNotOwner() public {
        vm.prank(buyer);
        paymentToken.approve(address(escrow), AMOUNT);
        vm.prank(buyer);
        bytes32 saleId = escrow.depositForBuy(LISTING_ID, AMOUNT, address(paymentToken), seller);

        vm.prank(buyer);
        vm.expectRevert("SendtagEscrow: not owner");
        escrow.releaseToSeller(saleId, ISendtagEscrow.SaleType.FixedPrice);
    }
}
