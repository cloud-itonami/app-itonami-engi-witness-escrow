// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {EngiWitnessEscrow} from "../src/EngiWitnessEscrow.sol";
import {MockERC20} from "./mocks/MockERC20.sol";

contract EngiWitnessEscrowTest is Test {
    EngiWitnessEscrow escrow;
    MockERC20 token;

    address arbiter = address(0xA12BE12);
    address guardian = address(0x64A2D);
    address treasury = address(0x7EEA5);
    address witness1 = address(0x1);
    address witness2 = address(0x2);
    address submitter = address(0x5);
    address stranger = address(0x9);

    uint256 constant MIN_BOND = 500e6; // 500 mUSDC (6 decimals)
    uint256 constant UNBOND_DELAY = 3 days;
    uint256 constant SLASH_TIMELOCK = 2 days;
    // Mirrors EngiWitnessEscrow.ROLE_ORDERING/ROLE_RECOMPUTE as plain
    // constants (not `escrow.ROLE_ORDERING()`): calling the contract inline
    // as a vm.prank/vm.expectRevert argument would itself be "the next
    // call" those cheatcodes apply to, silently consuming the prank/revert
    // expectation before the real call under test ever runs.
    uint8 constant ROLE_ORDERING = 1;
    uint8 constant ROLE_RECOMPUTE = 2;

    // Short string literals, all well under 32 bytes -- no truncation.
    // forge-lint: disable-next-line(unsafe-typecast)
    bytes32 constant EVIDENCE = bytes32("evidence-hash");

    function setUp() public {
        token = new MockERC20();
        escrow = new EngiWitnessEscrow(
            address(token), arbiter, guardian, treasury, MIN_BOND, UNBOND_DELAY, SLASH_TIMELOCK
        );
        token.mint(witness1, 10_000e6);
        token.mint(witness2, 10_000e6);
        vm.prank(witness1);
        token.approve(address(escrow), type(uint256).max);
        vm.prank(witness2);
        token.approve(address(escrow), type(uint256).max);
    }

    function _bond(address who, uint256 amount) internal {
        vm.prank(who);
        escrow.bond(amount, ROLE_ORDERING);
    }

    function _propose(address who, bytes32 evidence) internal {
        vm.prank(arbiter);
        escrow.proposeSlash(who, 9500, 500, submitter, evidence);
    }

    function _pendingExecutableAt(address who) internal view returns (uint64) {
        (,,,, uint64 executableAt) = escrow.pendingSlash(who);
        return executableAt;
    }

    // ── bond ─────────────────────────────────────────────────────────────

    function test_bond_transfersTokensAndRecordsRoles() public {
        _bond(witness1, 1000e6);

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
        escrow.bond(500e6, ROLE_RECOMPUTE);
        vm.stopPrank();

        (uint256 amount, uint8 roles) = escrow.bondOf(witness1);
        assertEq(amount, 1000e6);
        assertEq(roles, ROLE_ORDERING | ROLE_RECOMPUTE);
        assertTrue(escrow.hasRole(witness1, ROLE_ORDERING));
        assertTrue(escrow.hasRole(witness1, ROLE_RECOMPUTE));
    }

    function test_bond_whilePendingUnbondCancelsTheUnbondRequest() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        escrow.bond(500e6, ROLE_ORDERING);
        vm.stopPrank();

        assertEq(escrow.unbondRequestedAt(witness1), 0);
        assertEq(escrow.unbondAvailableAt(witness1), 0);
        vm.warp(block.timestamp + UNBOND_DELAY + 1);
        vm.prank(witness1);
        vm.expectRevert(EngiWitnessEscrow.UnbondNotRequested.selector);
        escrow.withdraw();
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
        uint256 availableAt = block.timestamp + UNBOND_DELAY;
        vm.warp(block.timestamp + UNBOND_DELAY - 1);
        vm.expectRevert(abi.encodeWithSelector(EngiWitnessEscrow.UnbondStillDelayed.selector, availableAt));
        escrow.withdraw();
        vm.stopPrank();
    }

    function test_withdraw_afterDelayElapsesReturnsFundsAndClearsBond() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        vm.warp(block.timestamp + UNBOND_DELAY + 1);
        escrow.withdraw();
        vm.stopPrank();

        (uint256 amount, uint8 roles) = escrow.bondOf(witness1);
        assertEq(amount, 0);
        assertEq(roles, 0);
        assertEq(token.balanceOf(witness1), 10_000e6);
    }

    function test_withdraw_withoutRequestingUnbondReverts() public {
        _bond(witness1, 1000e6);
        vm.prank(witness1);
        vm.expectRevert(EngiWitnessEscrow.UnbondNotRequested.selector);
        escrow.withdraw();
    }

    function test_cancelUnbond_clearsRequestAndBondSurvives() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        escrow.cancelUnbond();
        vm.stopPrank();

        (uint256 amount,) = escrow.bondOf(witness1);
        assertEq(amount, 1000e6);
        assertEq(escrow.unbondAvailableAt(witness1), 0);
    }

    function test_cancelUnbond_withNoRequestReverts() public {
        vm.prank(witness1);
        vm.expectRevert(EngiWitnessEscrow.UnbondNotRequested.selector);
        escrow.cancelUnbond();
    }

    // ── G4: the exit cannot be blocked (ADR-2608055000 I5) ───────────────

    function test_g4_unbondDelayCannotExceedTheImmutableCeiling() public {
        // The ceiling is read into a local FIRST. Calling
        // `escrow.MAX_UNBOND_DELAY_SECONDS()` inline inside vm.expectRevert's
        // argument is itself "the next call", so it consumes both the prank
        // and the revert expectation before the call under test runs -- the
        // exact hazard this file's ROLE_ORDERING comment documents.
        uint256 ceiling = escrow.MAX_UNBOND_DELAY_SECONDS();
        assertEq(ceiling, 30 days);

        vm.prank(arbiter);
        vm.expectRevert(abi.encodeWithSelector(EngiWitnessEscrow.UnbondDelayTooLong.selector, ceiling));
        escrow.updateUnbondDelay(ceiling + 1);
    }

    function test_g4_constructorRejectsAnUnbondDelayOverTheCeiling() public {
        vm.expectRevert(abi.encodeWithSelector(EngiWitnessEscrow.UnbondDelayTooLong.selector, 30 days));
        new EngiWitnessEscrow(address(token), arbiter, guardian, treasury, MIN_BOND, 31 days, SLASH_TIMELOCK);
    }

    function test_g4_raisingTheDelayDoesNotExtendAWithdrawalAlreadyInFlight() public {
        // THE regression. Before 2026-08-05 `withdraw` recomputed the deadline
        // from the CURRENT delay, so the arbiter could push an exit already in
        // progress arbitrarily far away -- repeatedly, and for everyone at
        // once.
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        vm.stopPrank();

        uint256 snapshot = escrow.unbondAvailableAt(witness1);

        vm.prank(arbiter);
        escrow.updateUnbondDelay(30 days);

        assertEq(escrow.unbondAvailableAt(witness1), snapshot, "the snapshot deadline is untouched");

        vm.warp(snapshot + 1);
        vm.prank(witness1);
        escrow.withdraw();
        assertEq(token.balanceOf(witness1), 10_000e6, "the witness left on the terms it started with");
    }

    function test_g4_aLoweredDelayAppliesToTheNextRequest() public {
        vm.prank(arbiter);
        escrow.updateUnbondDelay(1 days);

        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        vm.stopPrank();

        assertEq(escrow.unbondAvailableAt(witness1), block.timestamp + 1 days);
    }

    // ── G3: no key can confiscate alone (ADR-2608055000 I4) ──────────────

    function test_g3_proposeSlashMovesNoFunds() public {
        _bond(witness1, 1000e6);
        _propose(witness1, EVIDENCE);

        (uint256 amount,) = escrow.bondOf(witness1);
        assertEq(amount, 1000e6, "a claim is not a confiscation");
        assertEq(token.balanceOf(treasury), 0);
        assertEq(_pendingExecutableAt(witness1), block.timestamp + SLASH_TIMELOCK);
    }

    function test_g3_executeBeforeTheTimelockReverts() public {
        _bond(witness1, 1000e6);
        _propose(witness1, EVIDENCE);
        uint64 executableAt = _pendingExecutableAt(witness1);

        vm.warp(uint256(executableAt) - 1);
        vm.expectRevert(abi.encodeWithSelector(EngiWitnessEscrow.SlashNotYetExecutable.selector, executableAt));
        escrow.executeSlash(witness1);
    }

    function test_g3_executeAfterTheTimelockSplitsBetweenTreasuryAndWhistleblower() public {
        _bond(witness1, 1000e6);
        _propose(witness1, EVIDENCE);

        vm.warp(block.timestamp + SLASH_TIMELOCK + 1);
        escrow.executeSlash(witness1);

        assertEq(token.balanceOf(treasury), 950e6);
        assertEq(token.balanceOf(submitter), 50e6);
        (uint256 amount,) = escrow.bondOf(witness1);
        assertEq(amount, 0, "entire bond removed, not just the slashed fraction");
    }

    function test_g3_executeIsCallableByAnyone() public {
        _bond(witness1, 1000e6);
        _propose(witness1, EVIDENCE);

        vm.warp(block.timestamp + SLASH_TIMELOCK + 1);
        vm.prank(stranger);
        escrow.executeSlash(witness1);
        assertEq(token.balanceOf(treasury), 950e6);
    }

    function test_g3_proposeByNonArbiterReverts() public {
        _bond(witness1, 1000e6);

        vm.prank(witness2);
        vm.expectRevert(EngiWitnessEscrow.NotArbiter.selector);
        escrow.proposeSlash(witness1, 9500, 500, submitter, EVIDENCE);
    }

    function test_g3_theGuardianCannotPropose() public {
        _bond(witness1, 1000e6);

        vm.prank(guardian);
        vm.expectRevert(EngiWitnessEscrow.NotArbiter.selector);
        escrow.proposeSlash(witness1, 9500, 500, submitter, EVIDENCE);
    }

    function test_g3_theArbiterCannotVeto() public {
        _bond(witness1, 1000e6);
        _propose(witness1, EVIDENCE);

        vm.prank(arbiter);
        vm.expectRevert(EngiWitnessEscrow.NotGuardian.selector);
        escrow.vetoSlash(witness1);
    }

    function test_g3_aVetoStopsTheConfiscationAndTheBondSurvives() public {
        _bond(witness1, 1000e6);
        _propose(witness1, EVIDENCE);

        vm.prank(guardian);
        escrow.vetoSlash(witness1);

        assertEq(_pendingExecutableAt(witness1), 0);
        vm.warp(block.timestamp + SLASH_TIMELOCK + 1);
        vm.expectRevert(EngiWitnessEscrow.NoSlashPending.selector);
        escrow.executeSlash(witness1);

        (uint256 amount,) = escrow.bondOf(witness1);
        assertEq(amount, 1000e6);
        assertEq(token.balanceOf(treasury), 0);
    }

    function test_g3_vetoedEvidenceCannotBeReproposed() public {
        // Otherwise a veto is a speed bump the arbiter walks around by
        // resubmitting the same claim, and the separation buys nothing.
        _bond(witness1, 1000e6);
        _propose(witness1, EVIDENCE);
        vm.prank(guardian);
        escrow.vetoSlash(witness1);

        assertTrue(escrow.vetoedEvidence(EVIDENCE));
        vm.prank(arbiter);
        vm.expectRevert(EngiWitnessEscrow.EvidenceVetoed.selector);
        escrow.proposeSlash(witness1, 9500, 500, submitter, EVIDENCE);
    }

    function test_g3_aDifferentEvidenceRefIsStillProposable() public {
        _bond(witness1, 1000e6);
        _propose(witness1, EVIDENCE);
        vm.prank(guardian);
        escrow.vetoSlash(witness1);

        // forge-lint: disable-next-line(unsafe-typecast)
        _propose(witness1, bytes32("a-different-proof"));
        assertGt(_pendingExecutableAt(witness1), 0);
    }

    function test_g3_twoPendingSlashesAgainstOneWitnessAreRefused() public {
        _bond(witness1, 1000e6);
        _propose(witness1, EVIDENCE);

        vm.prank(arbiter);
        vm.expectRevert(EngiWitnessEscrow.SlashAlreadyPending.selector);
        // forge-lint: disable-next-line(unsafe-typecast)
        escrow.proposeSlash(witness1, 9500, 500, submitter, bytes32("another"));
    }

    function test_g3_proposeWithInvalidFractionsReverts() public {
        _bond(witness1, 1000e6);
        vm.prank(arbiter);
        vm.expectRevert(EngiWitnessEscrow.InvalidFractions.selector);
        escrow.proposeSlash(witness1, 9000, 500, submitter, EVIDENCE); // sums to 9500
    }

    function test_g3_proposeAgainstAnUnbondedWitnessReverts() public {
        vm.prank(arbiter);
        vm.expectRevert(EngiWitnessEscrow.NoBond.selector);
        escrow.proposeSlash(witness1, 9500, 500, submitter, EVIDENCE);
    }

    function test_g3_fullBurnWithNoRewardRecipientSendsNothingToZeroAddress() public {
        _bond(witness1, 1000e6);
        vm.prank(arbiter);
        escrow.proposeSlash(witness1, 10000, 0, address(0), bytes32(0));

        vm.warp(block.timestamp + SLASH_TIMELOCK + 1);
        escrow.executeSlash(witness1);

        assertEq(token.balanceOf(treasury), 1000e6);
        assertEq(token.balanceOf(address(0)), 0);
    }

    // ── G3: a pending slash blocks withdrawal, but only for a bounded time ──

    function test_g3_withdrawalIsBlockedWhileASlashIsPending() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        vm.stopPrank();

        _propose(witness1, EVIDENCE);

        vm.warp(block.timestamp + UNBOND_DELAY + 1);
        vm.prank(witness1);
        vm.expectRevert(EngiWitnessEscrow.SlashPendingBlocksWithdrawal.selector);
        escrow.withdraw();
    }

    function test_g3_anUnexecutedProposalExpiresAndUnblocksTheExit() public {
        // A pending slash blocks withdrawal, so an accusation nobody ever
        // executes would otherwise be an indefinite freeze -- I5 defeated
        // through the slashing door instead of the delay door.
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        vm.stopPrank();

        _propose(witness1, EVIDENCE);
        uint64 executableAt = _pendingExecutableAt(witness1);
        uint256 expiresAt = uint256(executableAt) + escrow.SLASH_EXECUTION_WINDOW();

        vm.warp(expiresAt + 1);
        vm.expectRevert(abi.encodeWithSelector(EngiWitnessEscrow.SlashProposalExpired.selector, expiresAt));
        escrow.executeSlash(witness1);

        vm.prank(stranger);
        escrow.expireSlash(witness1);
        assertEq(_pendingExecutableAt(witness1), 0);

        vm.prank(witness1);
        escrow.withdraw();
        assertEq(token.balanceOf(witness1), 10_000e6);
    }

    function test_g3_expiringTooEarlyReverts() public {
        _bond(witness1, 1000e6);
        _propose(witness1, EVIDENCE);
        uint256 expiresAt = uint256(_pendingExecutableAt(witness1)) + escrow.SLASH_EXECUTION_WINDOW();

        vm.expectRevert(abi.encodeWithSelector(EngiWitnessEscrow.SlashProposalNotExpired.selector, expiresAt));
        escrow.expireSlash(witness1);
    }

    function test_g3_executionClearsAnyPendingUnbondToo() public {
        vm.startPrank(witness1);
        escrow.bond(1000e6, ROLE_ORDERING);
        escrow.requestUnbond();
        vm.stopPrank();

        _propose(witness1, EVIDENCE);
        vm.warp(block.timestamp + SLASH_TIMELOCK + 1);
        escrow.executeSlash(witness1);

        assertEq(escrow.unbondRequestedAt(witness1), 0);
        assertEq(escrow.unbondAvailableAt(witness1), 0);
    }

    // ── governed configuration ───────────────────────────────────────────

    function test_updateArbiter_onlyCurrentArbiter() public {
        vm.prank(arbiter);
        escrow.updateArbiter(witness2);
        assertEq(escrow.arbiter(), witness2);

        // old arbiter can no longer act
        vm.prank(arbiter);
        vm.expectRevert(EngiWitnessEscrow.NotArbiter.selector);
        escrow.updateMinBond(1);
    }

    function test_g3_theArbiterCannotReplaceTheGuardian() public {
        // A check the checked party can remove is not a check.
        vm.prank(arbiter);
        vm.expectRevert(EngiWitnessEscrow.NotGuardian.selector);
        escrow.updateGuardian(arbiter);
        assertEq(escrow.guardian(), guardian);
    }

    function test_g3_theGuardianRotatesItself() public {
        vm.prank(guardian);
        escrow.updateGuardian(witness2);
        assertEq(escrow.guardian(), witness2);

        vm.prank(guardian);
        vm.expectRevert(EngiWitnessEscrow.NotGuardian.selector);
        escrow.updateGuardian(guardian);
    }

    function test_g3_constructorRejectsAZeroGuardian() public {
        // A zero guardian makes every veto impossible and quietly restores the
        // unilateral arbiter this redesign exists to remove.
        vm.expectRevert(EngiWitnessEscrow.ZeroAddress.selector);
        new EngiWitnessEscrow(
            address(token), arbiter, address(0), treasury, MIN_BOND, UNBOND_DELAY, SLASH_TIMELOCK
        );
    }

    function test_g3_constructorRejectsATimelockBelowTheFloor() public {
        vm.expectRevert(abi.encodeWithSelector(EngiWitnessEscrow.SlashTimelockTooShort.selector, 1 days));
        new EngiWitnessEscrow(address(token), arbiter, guardian, treasury, MIN_BOND, UNBOND_DELAY, 1 hours);
    }

    function test_g3_constructorRejectsATimelockAboveTheCeiling() public {
        // Found by `forge lint`, not by reading: executableAt is a uint64, so
        // an unbounded timelock could TRUNCATE into the past and make every
        // proposal instantly executable -- the timelock defeating itself. It
        // is also an unbounded withdrawal freeze, since a pending slash blocks
        // `withdraw`.
        vm.expectRevert(abi.encodeWithSelector(EngiWitnessEscrow.SlashTimelockTooLong.selector, 30 days));
        new EngiWitnessEscrow(address(token), arbiter, guardian, treasury, MIN_BOND, UNBOND_DELAY, 31 days);
    }

    function test_g3_aTimelockNearUint64OverflowIsRefusedRatherThanTruncated() public {
        // The concrete attack the ceiling closes: 2**64 seconds casts to 0, so
        // `executableAt` would be `block.timestamp + 0` -- executable in the
        // same block the claim was filed.
        vm.expectRevert(abi.encodeWithSelector(EngiWitnessEscrow.SlashTimelockTooLong.selector, 30 days));
        new EngiWitnessEscrow(
            address(token), arbiter, guardian, treasury, MIN_BOND, UNBOND_DELAY, uint256(type(uint64).max) + 1
        );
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
        _bond(witness1, 1000e6);
        vm.prank(witness2);
        escrow.bond(2000e6, ROLE_RECOMPUTE);

        (uint256 a1, uint8 r1) = escrow.bondOf(witness1);
        (uint256 a2, uint8 r2) = escrow.bondOf(witness2);
        assertEq(a1, 1000e6);
        assertEq(a2, 2000e6);
        assertEq(r1, ROLE_ORDERING);
        assertEq(r2, ROLE_RECOMPUTE);

        vm.prank(arbiter);
        escrow.proposeSlash(witness1, 10000, 0, address(0), bytes32(0));
        vm.warp(block.timestamp + SLASH_TIMELOCK + 1);
        escrow.executeSlash(witness1);

        (uint256 a2After,) = escrow.bondOf(witness2);
        assertEq(a2After, 2000e6, "slashing witness1 must not touch witness2's bond");
    }
}
