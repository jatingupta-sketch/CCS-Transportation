/**
 * @description Validation layer for the Wheels of Hope "Request Ride" flow.
 *              Encapsulates:
 *                - Location home-flag pre-fetch (one SOQL per createRides() call)
 *                - Location / date / time validation
 *                - Direction-aware time rules:
 *                    * Home → Hospital  => Appointment Start Time required
 *                    * Hospital → Home  => Approximate End Time required
 *                    * Round Trip       => Both Start and End required
 *
 *              Marked `without sharing` to mirror RideRequestService so the
 *              home-flag pre-fetch can read CCS-owned Locations not shared to
 *              portal users by default.
 *
 * @author      Jatin Gupta (NeuraFlash)
 * @group       Wheels of Hope - Phase 2 Backend
 * @last modified on  : 06-09-2026
**/
public without sharing class RideRequestValidator {

    /* ═════════════════════════════════════════════
       CONSTANTS
       ═════════════════════════════════════════════ */
    @TestVisible private static final Integer MIN_DAYS_AHEAD = 3;

    /* ═════════════════════════════════════════════
       LOCATION HOME-FLAG CACHE
       Populated once per validate() call so direction-
       aware checks run without re-querying.
       ═════════════════════════════════════════════ */
    private static Map<Id, Boolean> locationHomeMap;

    /* ═════════════════════════════════════════════
       PUBLIC API
       ═════════════════════════════════════════════ */

    /**
     * @description Public entry point invoked by RideRequestService.createRides().
     *              Pre-fetches location home flags, then validates each ride.
     *              Throws AuraHandledException on the first failure.
     * @param rides              List of ride payloads from the LWC.
     * @param resolvedAccountId  Rider's Account Id (used to flag home locations).
     */
    public static void validate(List<RideRequestService.RideInput> rides, Id resolvedAccountId) {
        if (rides == null || rides.isEmpty()) {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }
        prefetchLocationHomeFlags(rides, resolvedAccountId);
        validateRides(rides);
    }

    /* ═════════════════════════════════════════════
       LOCATION HOME-FLAG PRE-FETCH
       ═════════════════════════════════════════════ */

    /**
     * @description Queries all Location records referenced in the ride batch in a
     *              single SOQL call and populates locationHomeMap so the time
     *              validators can perform direction-aware checks without
     *              additional queries.
     * @param rides              Ride inputs containing pickup/destination Ids.
     * @param resolvedAccountId  Rider's Account Id to determine home ownership.
     */
    private static void prefetchLocationHomeFlags(List<RideRequestService.RideInput> rides, Id resolvedAccountId) {
        Set<Id> ids = new Set<Id>();
        for (RideRequestService.RideInput r : rides) {
            if (String.isNotBlank(r.pickupId)) {
                ids.add((Id) r.pickupId);
            }
            if (String.isNotBlank(r.destinationId)) {
                ids.add((Id) r.destinationId);
            }
        }
        locationHomeMap = new Map<Id, Boolean>();
        if (ids.isEmpty()) {
            return;
        }

        for (SObject so : [
            SELECT Id, AccountId
            FROM Location
            WHERE Id IN :ids
            WITH USER_Mode
        ]) {
            Id locAccountId = (Id) so.get('AccountId');
            locationHomeMap.put((Id) so.get('Id'), locAccountId == resolvedAccountId);
        }
    }

    /**
     * @description Returns true when the given Location Id belongs to the rider's
     *              Person Account, as determined by the pre-fetched locationHomeMap.
     * @param locationId  String representation of a Location record Id.
     * @return            True if home, false if CCS facility or unknown.
     */
    @TestVisible
    private static Boolean isLocationHome(String locationId) {
        if (String.isBlank(locationId) || locationHomeMap == null) {
            return false;
        }
        try {
            Id key = (Id) locationId;
            return locationHomeMap.containsKey(key) ? locationHomeMap.get(key) : false;
        } catch (Exception e) {
            return false;
        }
    }

    /* ═════════════════════════════════════════════
       VALIDATION
       ═════════════════════════════════════════════ */

    /**
     * @description Iterates the ride list and delegates each ride to validateSingleRide().
     * @param rides  List of ride inputs to validate.
     */
    @TestVisible
    private static void validateRides(List<RideRequestService.RideInput> rides) {
        Date earliestAllowed = Date.today().addDays(MIN_DAYS_AHEAD);
        for (Integer i = 0; i < rides.size(); i++) {
            validateSingleRide(rides[i], i + 1, earliestAllowed);
        }
    }

    /**
     * @description Runs location, date, and time validation for a single ride.
     * @param r               The ride input to validate.
     * @param rideNumber      1-based index used in error message prefixes.
     * @param earliestAllowed The minimum allowed ride date.
     */
    private static void validateSingleRide(RideRequestService.RideInput r, Integer rideNumber, Date earliestAllowed) {
        String prefix = System.Label.ride_RidePrefix + ' ' + rideNumber + ': ';
        validateLocations(r, prefix);
        validateDate(r, prefix, earliestAllowed);
        validateTimes(r, prefix);
    }

    /**
     * @description Validates that pickup and destination are present and different.
     * @param r       Ride input to validate.
     * @param prefix  Error message prefix including the ride number.
     */
    private static void validateLocations(RideRequestService.RideInput r, String prefix) {
        if (String.isBlank(r.pickupId)) {
            throw new AuraHandledException(prefix + System.Label.ride_Val_PickupRequired);
        }
        if (String.isBlank(r.destinationId)) {
            throw new AuraHandledException(prefix + System.Label.ride_Val_DestinationRequired);
        }
        if (r.pickupId == r.destinationId) {
            throw new AuraHandledException(prefix + System.Label.ride_Val_DifferentLocations);
        }
    }

    /**
     * @description Validates that a ride date is present and at least MIN_DAYS_AHEAD from today.
     * @param r               Ride input to validate.
     * @param prefix          Error message prefix.
     * @param earliestAllowed Pre-computed earliest allowed date.
     */
    private static void validateDate(RideRequestService.RideInput r, String prefix, Date earliestAllowed) {
        if (String.isBlank(r.rideDate)) {
            throw new AuraHandledException(prefix + System.Label.ride_Val_DateRequired);
        }
        Date d = parseDate(r.rideDate);
        if (d == null) {
            throw new AuraHandledException(prefix + System.Label.ride_Val_DateRequired);
        }
        if (d < earliestAllowed) {
            throw new AuraHandledException(prefix + System.Label.ride_Val_DateMin3Days);
        }
    }

    /**
     * @description Routes time validation to the appropriate sub-validator based on
     *              whether the ride is a round trip or a one-way trip.
     * @param r       Ride input to validate.
     * @param prefix  Error message prefix.
     */
    private static void validateTimes(RideRequestService.RideInput r, String prefix) {
        if (r.isRoundTrip == true) {
            validateRoundTripTimes(r, prefix);
        } else {
            validateOneWayTimes(r, prefix);
        }
    }

    /**
     * @description Validates that both start and end times are present and correctly ordered
     *              for a round-trip ride.
     * @param r       Ride input to validate.
     * @param prefix  Error message prefix.
     */
    private static void validateRoundTripTimes(RideRequestService.RideInput r, String prefix) {
        if (String.isBlank(r.appointmentStartTime)) {
            throw new AuraHandledException(prefix + System.Label.ride_Val_StartTimeRequired);
        }
        if (String.isBlank(r.approximateEndTime)) {
            throw new AuraHandledException(prefix + System.Label.ride_Val_EndTimeRequired);
        }
        if (r.appointmentStartTime == r.approximateEndTime) {
            throw new AuraHandledException(prefix + System.Label.ride_Val_TimesEqual);
        }
        if (r.appointmentStartTime > r.approximateEndTime) {
            throw new AuraHandledException(prefix + System.Label.ride_Val_EndAfterStart);
        }
    }

    /**
     * @description Validates time requirements for a one-way ride based on direction:
     *              Home-to-hospital requires Start Time; hospital-to-home requires End Time.
     * @param r       Ride input to validate.
     * @param prefix  Error message prefix.
     */
    private static void validateOneWayTimes(RideRequestService.RideInput r, String prefix) {
        Boolean pickupIsHome      = isLocationHome(r.pickupId);
        Boolean destinationIsHome = isLocationHome(r.destinationId);

        if (pickupIsHome && !destinationIsHome) {
            // Home → Hospital: Appointment Start Time required
            if (String.isBlank(r.appointmentStartTime)) {
                throw new AuraHandledException(prefix + System.Label.ride_Val_StartTimeRequired);
            }
        } else if (!pickupIsHome && destinationIsHome) {
            // Hospital → Home: Approximate End Time required
            if (String.isBlank(r.approximateEndTime)) {
                throw new AuraHandledException(prefix + System.Label.ride_Val_EndTimeRequired);
            }
        } else {
            // Neither/both home: at least one time is required
            Boolean hasTime = String.isNotBlank(r.appointmentStartTime)
                           || String.isNotBlank(r.approximateEndTime);
            if (!hasTime) {
                throw new AuraHandledException(prefix + System.Label.ride_Val_TimeRequired);
            }
        }
    }

    /* ═════════════════════════════════════════════
       HELPERS
       ═════════════════════════════════════════════ */

    /**
     * @description Parses a date string (yyyy-MM-dd) or Date object into a Salesforce Date.
     *              Local copy so the validator has no compile-time dependency on
     *              service-side helper visibility.
     * @param val  String or Date object to parse.
     * @return     Parsed Date, or null if blank or unparseable.
     */
    @TestVisible
    private static Date parseDate(Object val) {
        if (val == null) {
            return null;
        }
        if (val instanceof Date) {
            return (Date) val;
        }
        String s = String.valueOf(val);
        if (String.isBlank(s)) {
            return null;
        }
        try {
            return Date.valueOf(s);
        } catch (Exception e) {
            return null;
        }
    }
}