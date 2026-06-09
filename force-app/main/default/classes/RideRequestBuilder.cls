/**
 * @description Builders for parent and child WorkOrders in the Wheels of Hope
 *              ride flow. Pure in-memory construction — no SOQL, no DML.
 *              Extracted from RideRequestService to keep that class under
 *              the PMD cognitive-complexity threshold.
 *
 * @author      Jatin Gupta (NeuraFlash)
 * @group       Wheels of Hope - Phase 2 Backend
 * @last modified on  : 06-09-2026
**/
public with sharing class RideRequestBuilder {

    /* ═════════════════════════════════════════════
       CONSTANTS
       ═════════════════════════════════════════════ */
    @TestVisible private static final String ROUND_TRIP_VALUE   = 'Round Trip';
    @TestVisible private static final String ONE_WAY_VALUE      = 'One Way';
    @TestVisible private static final String DIRECTION_OUTBOUND = 'Outbound';
    @TestVisible private static final String DIRECTION_INBOUND  = 'Inbound';
    @TestVisible private static final String STATUS_NEW         = 'New';
    @TestVisible private static final String STATUS_PENDING     = 'Pending';
    @TestVisible private static final String PROGRAM_TRANSPORT  = 'Transportation';

    /**
     * @description Groups the four fields needed to build a child WorkOrder leg,
     *              keeping buildChild() under the 4-parameter PMD threshold.
     */
    private class ChildLegInput {
        String    direction;
        Id        pickup;
        Id        destination;
        WorkOrder parent;
    }

    /**
     * @description Builds a parent WorkOrder from a RideInput and resolved identifiers.
     * @param r          The ride input.
     * @param accId      Account Id to stamp on the record.
     * @param contactId  Contact Id to stamp on the record (may be null).
     * @return           Unsaved parent WorkOrder.
     */
    public static WorkOrder buildParent(RideRequestService.RideInput r, Id accId, Id contactId) {
        WorkOrder p                = new WorkOrder();
        p.AccountId                = accId;
        if (contactId != null) {
            p.ContactId = contactId;
        }
        p.Appointment_Date__c      = RideRequestUtils.parseDate(r.rideDate);
        p.Round_Trip__c            = (r.isRoundTrip == true) ? ROUND_TRIP_VALUE : ONE_WAY_VALUE;
        p.Pickup__c                = RideRequestUtils.parseId(r.pickupId);
        p.Destination__c           = RideRequestUtils.parseId(r.destinationId);
        p.Booking_Purposes__c      = RideRequestUtils.joinValues(r.bookingPurposes);
        p.Luggage_Mobility_Aids__c = RideRequestUtils.joinValues(r.mobilityAids);
        p.Status                   = STATUS_NEW;
        p.Program__c               = PROGRAM_TRANSPORT;
        p.Appointment_Start__c     = RideRequestUtils.parseTime(r.appointmentStartTime);
        p.Approximate_End__c       = RideRequestUtils.parseTime(r.approximateEndTime);
        return p;
    }

    /**
     * @description Builds the outbound child WorkOrder, plus an inbound child
     *              when the ride is a round trip.
     * @param r       The ride input.
     * @param parent  The already-inserted parent WorkOrder.
     * @return        List of unsaved child WorkOrders.
     */
    public static List<WorkOrder> buildChildren(RideRequestService.RideInput r, WorkOrder parent) {
        List<WorkOrder> kids = new List<WorkOrder>();

        ChildLegInput outbound = new ChildLegInput();
        outbound.direction     = DIRECTION_OUTBOUND;
        outbound.pickup        = parent.Pickup__c;
        outbound.destination   = parent.Destination__c;
        outbound.parent        = parent;
        kids.add(buildChild(r, outbound));

        if (r.isRoundTrip == true) {
            ChildLegInput inbound = new ChildLegInput();
            inbound.direction    = DIRECTION_INBOUND;
            inbound.pickup       = parent.Destination__c;
            inbound.destination  = parent.Pickup__c;
            inbound.parent       = parent;
            kids.add(buildChild(r, inbound));
        }
        return kids;
    }

    /**
     * @description Builds a single child WorkOrder leg from a ChildLegInput.
     */
    private static WorkOrder buildChild(RideRequestService.RideInput r, ChildLegInput leg) {
        WorkOrder c                = new WorkOrder();
        c.ParentWorkOrderId        = leg.parent.Id;
        c.AccountId                = leg.parent.AccountId;
        if (leg.parent.ContactId != null) {
            c.ContactId = leg.parent.ContactId;
        }
        c.Direction__c             = leg.direction;
        c.Pickup__c                = leg.pickup;
        c.Destination__c           = leg.destination;
        c.Appointment_Date__c      = RideRequestUtils.parseDate(r.rideDate);
        c.Appointment_Start__c     = RideRequestUtils.parseTime(r.appointmentStartTime);
        c.Approximate_End__c       = RideRequestUtils.parseTime(r.approximateEndTime);
        c.Booking_Purposes__c      = RideRequestUtils.joinValues(r.bookingPurposes);
        c.Luggage_Mobility_Aids__c = RideRequestUtils.joinValues(r.mobilityAids);
        c.Status                   = STATUS_PENDING;
        c.Program__c               = PROGRAM_TRANSPORT;
        return c;
    }

    /**
     * @description Exposes the round-trip token so the service can compare it
     *              when populating RideInput.isRoundTrip during duplicate.
     */
    public static String getRoundTripValue() {
        return ROUND_TRIP_VALUE;
    }
}