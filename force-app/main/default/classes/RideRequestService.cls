/**
 * @description Orchestrator for the Wheels of Hope "Request Ride" flow.
 *              Public surface area exposed to the LWC:
 *                - getInitialData()  -> delegates to RideRequestDataLoader
 *                - createRides()     -> resolve user -> validate -> build -> insert
 *                - getRideForDuplicate()
 *
 *              All other concerns live in dedicated classes:
 *                - RideRequestValidator  : input validation + direction-aware rules
 *                - RideRequestBuilder    : WorkOrder construction
 *                - RideRequestDataLoader : initial data + location queries
 *                - RideRequestUtils      : pure parse/format helpers
 *
 *              Marked `without sharing` so portal users can write WorkOrders
 *              tied to CCS-owned Locations that aren't shared to them by default.
 *
 * @author      Jatin Gupta (NeuraFlash)
 * @group       Wheels of Hope - Phase 2 Backend
 * @last modified on  : 06-09-2026
**/
public without sharing class RideRequestService {

    /* ═════════════════════════════════════════════
       LWC-FACING WRAPPER  (must stay in this class —
       LWC references the Apex type by name)
       ═════════════════════════════════════════════ */

    /**
     * @description Input payload for a single ride sent from the LWC.
     */
    public class RideInput {
        @AuraEnabled public Boolean      isRoundTrip;
        @AuraEnabled public String       pickupId;
        @AuraEnabled public String       destinationId;
        @AuraEnabled public String       rideDate;
        @AuraEnabled public String       appointmentStartTime;
        @AuraEnabled public String       approximateEndTime;
        @AuraEnabled public List<String> bookingPurposes;
        @AuraEnabled public List<String> mobilityAids;
    }

    /**
     * @description Carries resolved Account and Contact Ids from user context lookup.
     */
    private class UserContext {
        Id accountId;
        Id contactId;
    }

    /* ═════════════════════════════════════════════
       INITIAL DATA (delegated)
       ═════════════════════════════════════════════ */

    /**
     * @description Thin pass-through to RideRequestDataLoader so the LWC can
     *              continue calling RideRequestService.getInitialData.
     */
    public static RideRequestDataLoader.InitialDataWrapper getInitialData(Id accountId) {
        return RideRequestDataLoader.getInitialData(accountId);
    }

    /* ═════════════════════════════════════════════
       CREATE RIDES
       ═════════════════════════════════════════════ */

    /**
     * @description Entry point for ride creation. Resolves user context,
     *              delegates validation, then performs DML.
     */
    public static List<Id> createRides(List<RideInput> rides, Id accountIdOverride) {
        if (rides == null || rides.isEmpty()) {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }

        Id accId     = accountIdOverride;
        Id contactId = null;

        if (accId == null) {
            UserContext ctx = resolveUserContext();
            accId     = ctx.accountId;
            contactId = ctx.contactId;
        } else {
            contactId = resolveContactFromAccount(accId);
        }

        RideRequestValidator.validate(rides, accId);

        return insertRides(rides, accId, contactId);
    }

    /**
     * @description Resolves Account and Contact Ids from the currently logged-in user.
     */
    private static UserContext resolveUserContext() {
        List<User> users = [
            SELECT Id, ContactId, Contact.AccountId, AccountId
            FROM User
            WHERE Id = :UserInfo.getUserId()
            WITH USER_MODE
            LIMIT 1
        ];
        if (users.isEmpty()) {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }

        User u          = users[0];
        UserContext ctx = new UserContext();

        if (u.ContactId != null && u.Contact.AccountId != null) {
            ctx.accountId = u.Contact.AccountId;
            ctx.contactId = u.ContactId;
        } else if (u.AccountId != null) {
            ctx.accountId = u.AccountId;
            ctx.contactId = resolveContactFromAccount(u.AccountId);
        } else {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }
        return ctx;
    }

    /**
     * @description Queries the PersonContactId from the given Account.
     */
    private static Id resolveContactFromAccount(Id accId) {
        List<Account> accs = [
            SELECT Id, PersonContactId
            FROM Account
            WHERE Id = :accId
            WITH USER_MODE
            LIMIT 1
        ];
        if (accs.isEmpty()) {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }
        return accs[0].PersonContactId;
    }

    /**
     * @description Performs the DML to insert parent and child WorkOrders.
     *              Rolls back the entire transaction on any failure.
     */
    private static List<Id> insertRides(List<RideInput> rides, Id accId, Id contactId) {
        Savepoint sp            = Database.setSavepoint();
        List<Id> createdParents = new List<Id>();

        try {
            List<WorkOrder> parents = new List<WorkOrder>();
            for (RideInput r : rides) {
                parents.add(RideRequestBuilder.buildParent(r, accId, contactId));
            }
            insert as system parents;

            List<WorkOrder> children = new List<WorkOrder>();
            for (Integer i = 0; i < rides.size(); i++) {
                children.addAll(RideRequestBuilder.buildChildren(rides[i], parents[i]));
            }
            if (!children.isEmpty()) {
                insert as system children;
            }

            for (WorkOrder p : parents) {
                createdParents.add(p.Id);
            }

        } catch (DmlException dml) {
            Database.rollback(sp);
            throw new AuraHandledException(extractDmlMessage(dml));
        } catch (Exception e) {
            Database.rollback(sp);
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }
        return createdParents;
    }

    /**
     * @description Extracts a clean message from a DmlException.
     */
    private static String extractDmlMessage(DmlException dml) {
        String raw = dml.getDmlMessage(0);
        if (raw != null && raw.contains(',')) {
            raw = raw.substringAfter(',').trim();
        }
        if (raw != null && raw.contains(':')) {
            raw = raw.substringBeforeLast(':').trim();
        }
        return String.isBlank(raw) ? System.Label.ride_Err_Generic : raw;
    }

    /* ═════════════════════════════════════════════
       DUPLICATE RIDE
       ═════════════════════════════════════════════ */

    /**
     * @description Loads an existing parent WorkOrder and maps its fields into a
     *              RideInput so the LWC can pre-populate a new ride form.
     *              The ride date is intentionally not copied.
     */
    public static RideInput getRideForDuplicate(Id workOrderId) {
        if (workOrderId == null) {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }

        List<WorkOrder> results = [
            SELECT Id, Round_Trip__c, Pickup__c, Destination__c,
                   Booking_Purposes__c, Luggage_Mobility_Aids__c,
                   Appointment_Start__c, Approximate_End__c
            FROM WorkOrder
            WHERE Id = :workOrderId
            WITH USER_MODE
            LIMIT 1
        ];
        if (results.isEmpty()) {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }

        WorkOrder parent       = results[0];
        RideInput r            = new RideInput();
        r.isRoundTrip          = (parent.Round_Trip__c == RideRequestBuilder.getRoundTripValue());
        r.pickupId             = parent.Pickup__c;
        r.destinationId        = parent.Destination__c;
        r.bookingPurposes      = RideRequestUtils.splitValues(parent.Booking_Purposes__c);
        r.mobilityAids         = RideRequestUtils.splitValues(parent.Luggage_Mobility_Aids__c);
        r.appointmentStartTime = RideRequestUtils.timeAsHHmm(parent.Appointment_Start__c);
        r.approximateEndTime   = RideRequestUtils.timeAsHHmm(parent.Approximate_End__c);
        r.rideDate             = null;
        return r;
    }
}