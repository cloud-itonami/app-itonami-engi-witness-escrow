// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {EngiWitnessEscrow} from "../src/EngiWitnessEscrow.sol";
import {MockERC20} from "./mocks/MockERC20.sol";

contract EngiWitnessEscrowTest is Test {
    EngiWitnessEscrow escrow;
    MockERC20 token;

    address arbiter = address(0xA12BE12);
    address treasury = address(0x7EEA5);
    address witness1 = address(0x1);
    address witness2 = address(0x2);
    address submitter = address(0x5);

    uint256 constant MIN_BOND = 500e6; // 500 mUSDC (6 decimals)
    uint256 constant UNBOND_DELAY = 3 days;
    // Mirrors EngiWitnessEscrow.ROLE_ORDERING/ROLE_RECOMPUTE as plain
    // constants (not `escrow.ROLE_ORDERING()`): calling the contract inline
    // as a vm.prank/vm.expectRevert argument would itself be "the next
    // call" those cheatcodes apply to, silently consuming the prank/revert
    // expectation before the real call under test ever runs.
    uint8 constant ROLE_ORDERING = 1;
    uint8 constant ROLE_RECOMPUTE = 2;

    function setUp() public {
        token = new MockERC20();
        escrow = new EngiWitnessEscrow(address(token), arbiter, treasury, MIN_BOND, UNBOND_DELAY);
        token.mint(witness1, 10_000e6);
        token.mint(witness2, 10_000e6);
        vm.prank(witness1);
        token.approve(address(escrow), type(uint256).max);
        vm.prank(witness2);
        token.approve(address(escrow), type(uint256).max);
    }

    // ── bond ─────────────────────────────────────────────────────────────

    function test_bond_transfersTokensAndRecordsRoles() public {
        vm.prank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);

        (uint256 amount, uint8 roles) = escrow.bondOf(witness1);
        assertEq(amount, 1000e6);
        assertEq(roles, ROLE_ORDERING);
        assertEq(token.balanceOf(address(escrow)), 1000e6);
        assertEq(token.balanceOf(witness1), 9000e6);
    }

    function test_bond_zeroAmountReverts() public {
        vm.prank(witness1);
        vm.expectRevert(EngiWitnessEscrow.ZeroAmount.selector);
        escrow.bond(0, ROLE_ORDERING);
    }

    function test_bond_accumulatesAndOrsRoles() public {
        vm.startPrank(witness1);
        escrow.bond(500e6, ROLE_ORDERING);
        escrow.bond(300e6, ROLE_RECOMPUTE);
        vm.stopPrank();

        (uint256 amount,) = escrow.bondOf(witness1);
        assertEq(amount, 800e6);
        assertTrue(escrow.hasRole(witness1, ROLE_ORDERING));
        assertTrue(escrow.hasRole(witness1, ROLE_RECOMPUTE));
    }

    function test_bond_emitsEvent() public {
        vm.expectEmit(true, false, false, true);
        emit EngiWitnessEscrow.Bonded(witness1, 1000e6, ROLE_ORDERING, 1000e6);
        vm.prank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
    }

    function test_bond_whilePendingUnbondCancelsTheUnbondRequest() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        escrow.bond(1e6, ROLE_ORDERING);
        vm.stopPrank();

        vm.warp(block.timestamp + UNBOND_DELAY + 1);
        vm.prank(witness1);
        vm.expectRevert(EngiWitnessEscrow.UnbondNotRequested.selector);
        escrow.withdraw();

        (uint256 amount,) = escrow.bondOf(witness1);
        assertEq(amount, 1001e6, "the top-up bond is untouched, only the unbond REQUEST was cancelled");
    }

    // ── unbonding delay ──────────────────────────────────────────────────

    function test_requestUnbond_withNoBondReverts() public {
        vm.prank(witness1);
        vm.expectRevert(EngiWitnessEscrow.NoBond.selector);
        escrow.requestUnbond();
    }

    function test_withdraw_beforeDelayElapsesReverts() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        vm.warp(block.timestamp + UNBOND_DELAY - 1);
        vm.expectRevert(
            abi.encodeWithSelector(EngiWitnessEscrow.UnbondStillDelayed.selector, block.timestamp + 1)
        );
        escrow.withdraw();
        vm.stopPrank();
    }

    function test_withdraw_afterDelayElapsesReturnsFundsAndClearsBond() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        vm.warp(block.timestamp + UNBOND_DELAY);
        escrow.withdraw();
        vm.stopPrank();

        (uint256 amount,) = escrow.bondOf(witness1);
        assertEq(amount, 0);
        assertEq(token.balanceOf(witness1), 10_000e6, "full principal returned, no fee");
        assertEq(token.balanceOf(address(escrow)), 0);
    }

    function test_withdraw_withoutRequestingUnbondReverts() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        vm.expectRevert(EngiWitnessEscrow.UnbondNotRequested.selector);
        escrow.withdraw();
        vm.stopPrank();
    }

    function test_cancelUnbond_clearsRequestAndBondSurvives() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        escrow.cancelUnbond();
        vm.warp(block.timestamp + UNBOND_DELAY + 1);
        vm.expectRevert(EngiWitnessEscrow.UnbondNotRequested.selector);
        escrow.withdraw();
        vm.stopPrank();

        (uint256 amount,) = escrow.bondOf(witness1);
        assertEq(amount, 1000e6, "bond untouched by a cancelled unbond");
    }

    function test_cancelUnbond_withNoRequestReverts() public {
        vm.prank(witness1);
        vm.expectRevert(EngiWitnessEscrow.UnbondNotRequested.selector);
        escrow.cancelUnbond();
    }

    // ── slashing (arbiter-gated, equivocation-only per off-chain verify) ──

    function test_slash_splitsBetweenTreasuryAndWhistleblower() public {
        vm.prank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);

        vm.prank(arbiter);
        // forge-lint: disable-next-line(unsafe-typecast)
        escrow.slash(witness1, 9500, 500, submitter, bytes32("evidence-hash")); // short literal fits, no truncation

        assertEq(token.balanceOf(treasury), 950e6);
        assertEq(token.balanceOf(submitter), 50e6);
        (uint256 amount,) = escrow.bondOf(witness1);
        assertEq(amount, 0, "entire bond removed, not just the slashed fraction");
    }

    function test_slash_clearsAnyPendingUnbondToo() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        vm.stopPrank();

        vm.prank(arbiter);
        escrow.slash(witness1, 10000, 0, address(0), bytes32(0));

        vm.warp(block.timestamp + UNBOND_DELAY + 1);
        vm.prank(witness1);
        vm.expectRevert(EngiWitnessEscrow.UnbondNotRequested.selector);
        escrow.withdraw();
    }

    function test_slash_byNonArbiterReverts() public {
        vm.prank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);

        vm.prank(witness2);
        vm.expectRevert(EngiWitnessEscrow.NotArbiter.selector);
        escrow.slash(witness1, 9500, 500, submitter, bytes32(0));
    }

    function test_slash_withInvalidFractionsReverts() public {
        vm.prank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);

        vm.prank(arbiter);
        vm.expectRevert(EngiWitnessEscrow.InvalidFractions.selector);
        escrow.slash(witness1, 9000, 500, submitter, bytes32(0)); // sums to 9500, not 10000
    }

    function test_slash_withNoBondReverts() public {
        vm.prank(arbiter);
        vm.expectRevert(EngiWitnessEscrow.NoBond.selector);
        escrow.slash(witness1, 9500, 500, submitter, bytes32(0));
    }

    function test_slash_fullBurnWithNoRewardRecipientSendsNothingToZeroAddress() public {
        vm.prank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);

        vm.prank(arbiter);
        escrow.slash(witness1, 10000, 0, address(0), bytes32(0));

        assertEq(token.balanceOf(treasury), 1000e6);
        assertEq(token.balanceOf(address(0)), 0);
    }

    // ── arbiter-governed config ──────────────────────────────────────────

    function test_updateArbiter_onlyCurrentArbiter() public {
        vm.prank(arbiter);
        escrow.updateArbiter(witness2);
        assertEq(escrow.arbiter(), witness2);

        // old arbiter can no longer act
        vm.prank(arbiter);
        vm.expectRevert(EngiWitnessEscrow.NotArbiter.selector);
        escrow.updateMinBond(1);
    }

    function test_updateMinBond_onlyArbiter() public {
        vm.prank(witness1);
        vm.expectRevert(EngiWitnessEscrow.NotArbiter.selector);
        escrow.updateMinBond(1000e6);

        vm.prank(arbiter);
        escrow.updateMinBond(1000e6);
        assertEq(escrow.minBond(), 1000e6);
    }

    function test_updateUnbondDelay_onlyArbiter() public {
        vm.prank(arbiter);
        escrow.updateUnbondDelay(7 days);
        assertEq(escrow.unbondDelaySeconds(), 7 days);
    }

    // ── independent witness bonds don't interfere ───────────────────────

    function test_twoWitnessesBondsAreIndependent() public {
        vm.prank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        vm.prank(witness2);
        escrow.bond(2000e6, ROLE_RECOMPUTE);

        (uint256 a1, uint8 r1) = escrow.bondOf(witness1);
        (uint256 a2, uint8 r2) = escrow.bondOf(witness2);
        assertEq(a1, 1000e6);
        assertEq(a2, 2000e6);
        assertEq(r1, ROLE_ORDERING);
        assertEq(r2, ROLE_RECOMPUTE);

        vm.prank(arbiter);
        escrow.slash(witness1, 10000, 0, address(0), bytes32(0));

        (uint256 a2After,) = escrow.bondOf(witness2);
        assertEq(a2After, 2000e6, "slashing witness1 must not touch witness2's bond");
    }
}
