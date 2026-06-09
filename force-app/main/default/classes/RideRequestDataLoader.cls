/**
 * @description Read-only data loader for the Wheels of Hope ride flow:
 *              resolves the rider's account, queries state-filtered locations,
 *              and returns active picklist values for the form.
 *              Marked `without sharing` so portal users can read CCS-owned
 *              Location records they aren't explicitly shared on.
 *
 * @author      Jatin Gupta (NeuraFlash)
 * @group       Wheels of Hope - Phase 2 Backend
 * @last modified on  : 06-09-2026
**/
public without sharing class RideRequestDataLoader {

    /* ═════════════════════════════════════════════
       CONSTANTS
       ═════════════════════════════════════════════ */
    @TestVisible private static final String  LOC_TYPE_CLIENT = 'Client';
    @TestVisible private static final String  LOC_TYPE_CCS    = 'CCS';
    @TestVisible private static final Integer LOCATION_LIMIT  = 200;

    /* ═════════════════════════════════════════════
       WRAPPERS (moved here from RideRequestService)
       ═════════════════════════════════════════════ */

    /**
     * @description Response wrapper returned to the LWC on initial load.
     */
    public class InitialDataWrapper {
        @AuraEnabled public List<LocationOption> locations;
        @AuraEnabled public List<String>         bookingPurposes;
        @AuraEnabled public List<String>         mobilityAids;
    }

    /**
     * @description A single selectable location for the ride form.
     */
    public class LocationOption {
        @AuraEnabled public Id      id;
        @AuraEnabled public String  name;
        @AuraEnabled public String  type;
        @AuraEnabled public Boolean isHome;
    }

    /* ═════════════════════════════════════════════
       PUBLIC API
       ═════════════════════════════════════════════ */

    /**
     * @description Loads locations and picklists for the LWC.
     * @param accountId  Account Id when called from an internal Quick Action;
     *                   null when called from the Experience Cloud portal.
     */
    public static InitialDataWrapper getInitialData(Id accountId) {
        try {
            InitialDataWrapper wrap = new InitialDataWrapper();
            Id resolvedAccountId    = resolveAccountId(accountId);
            String state            = resolveState(resolvedAccountId);
            List<SObject> rawLocs   = queryLocations(state);

            wrap.locations       = buildLocationOptions(rawLocs, resolvedAccountId);
            wrap.bookingPurposes = getPicklistValues(WorkOrder.Booking_Purposes__c.getDescribe());
            wrap.mobilityAids    = getPicklistValues(WorkOrder.Luggage_Mobility_Aids__c.getDescribe());
            return wrap;

        } catch (AuraHandledException ahe) {
            throw ahe;
        } catch (Exception e) {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }
    }

    /* ═════════════════════════════════════════════
       INTERNALS
       ═════════════════════════════════════════════ */

    /**
     * @description Returns the accountId when supplied, otherwise resolves it
     *              from the logged-in portal user's Contact relationship.
     */
    private static Id resolveAccountId(Id accountId) {
        if (accountId != null) {
            return accountId;
        }
        List<User> users = [
            SELECT Id, ContactId, Contact.AccountId
            FROM User
            WHERE Id = :UserInfo.getUserId()
            WITH USER_MODE
            LIMIT 1
        ];
        if (!users.isEmpty() && users[0].ContactId != null && users[0].Contact.AccountId != null) {
            return users[0].Contact.AccountId;
        }
        return null;
    }

    /**
     * @description Determines the billing/mailing state for the given Account
     *              so CCS facilities can be filtered to the rider's region.
     */
    private static String resolveState(Id resolvedAccountId) {
        if (resolvedAccountId == null) {
            return null;
        }
        List<Account> accs = [
            SELECT Id, BillingState, PersonMailingState, IsPersonAccount
            FROM Account
            WHERE Id = :resolvedAccountId
            WITH USER_MODE
            LIMIT 1
        ];
        if (accs.isEmpty()) {
            return null;
        }
        Account acc  = accs[0];
        String state = acc.IsPersonAccount ? acc.PersonMailingState : acc.BillingState;
        return String.isBlank(state) ? acc.BillingState : state;
    }

    /**
     * @description Converts raw Location SObjects into LocationOption wrappers,
     *              setting isHome = true for locations owned by the rider's Account.
     * @param rawLocs   List of Location SObjects (from SOQL).
     * @param resolvedAccountId  Rider's Account Id.
     * @return optionsList<LocationOption> options);
     */
    private static List<LocationOption> buildLocationOptions(List<SObject> rawLocs, Id resolvedAccountId) {
        List<LocationOption> options = new List<LocationOption>();
        for (SObject so : rawLocs) {
            LocationOption o     = new LocationOption();
            o.id                 = (Id) so.get('Id');
            o.name               = (String) so.get('Name');
            Id locAccountId      = (Id) so.get('AccountId');
            Boolean isRiderOwned = (locAccountId == resolvedAccountId);
            o.isHome             = isRiderOwned;
            o.type               = isRiderOwned ? LOC_TYPE_CLIENT : LOC_TYPE_CCS;
            options.add(o);
        }
        return options;
    }

    /**
     * @description Queries Location records filtered by VisitorAddress.State when
     *              a state is available, otherwise returns all non-orphan locations.
     * @param state 
     * @return List<SObject>
     */
    @TestVisible
    private static List<SObject> queryLocations(String state) {
        if (String.isNotBlank(state)) {
            return [
                SELECT Id, Name, AccountId,
                       VisitorAddress.State,
                       Account.IsPersonAccount
                FROM Location
                WHERE AccountId != null
                  AND VisitorAddress.State != null
                  AND VisitorAddress.State = :state
                WITH SYSTEM_MODE
                ORDER BY Name
                LIMIT :LOCATION_LIMIT
            ];
        }
        return [
            SELECT Id, Name, AccountId,
                   VisitorAddress.State,
                   Account.IsPersonAccount
            FROM Location
            WHERE AccountId != null
            WITH SYSTEM_MODE
            ORDER BY Name
            LIMIT :LOCATION_LIMIT
        ];
    }

    /**
     * @description Returns active picklist values for a given field.
     * @return List<String>
     * 
     */
    private static List<String> getPicklistValues(Schema.DescribeFieldResult fieldResult) {
        List<String> values = new List<String>();
        for (Schema.PicklistEntry pe : fieldResult.getPicklistValues()) {
            if (pe.isActive()) {
                values.add(pe.getValue());
            }
        }
        return values;
    }
}