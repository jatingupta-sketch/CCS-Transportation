/**
 * @description Controller for the Wheels of Hope "Request Ride" LWC.
 *              Delegates to RideRequestService for all business logic.
 *              AuraHandledExceptions from the service layer are passed
 *              through as-is so the LWC receives the original message.
 *
 *              `createRides` takes a JSON string instead of a typed list
 *              because LWC's auto-deserializer fails to bind nested wrapper
 *              fields reliably. Manual `JSON.deserialize` always works.
 *
 *              NOTE: After the Phase 2 refactor, the InitialDataWrapper
 *              type lives in RideRequestDataLoader (read-only layer), not
 *              in RideRequestService. The LWC contract is unchanged — only
 *              the Apex return type's namespace moved.
 *
 * @author      Jatin Gupta (NeuraFlash)
 * @group       Wheels of Hope - Phase 2 Backend
 * @last modified on  : 06-09-2026
**/
public without sharing class RideRequestController {

    /**
     * Returns initial data for the Request Ride LWC:
     *   - Locations (Person Account + CCS by state)
     *   - Booking Purposes picklist values
     *   - Mobility Aids picklist values
     *
     * @param accountId  Optional Account context. If null, resolves from current user.
     * @return RideRequestDataLoader.InitialDataWrapper
     */
    @AuraEnabled(cacheable=true)
    public static RideRequestDataLoader.InitialDataWrapper getInitialData(Id accountId) {
        try {
            return RideRequestService.getInitialData(accountId);
        } catch (AuraHandledException ahe) {
            throw ahe;
        } catch (Exception e) {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }
    }

    /**
     * Creates Parent + Child WorkOrders for the rides submitted from the LWC.
     * Returns the list of created parent WorkOrder Ids.
     *
     * @param ridesJson           JSON-serialized list of RideInput from the LWC.
     * @param accountIdOverride   Optional Account override (used in internal Quick Action mode).
     * @return           List of created parent WorkOrder Ids.
     */
    @AuraEnabled
    public static List<Id> createRides(String ridesJson, Id accountIdOverride) {
        try {
            // Manual deserialization — bypasses LWC's auto-deserializer
            // which fails to bind nested wrapper fields reliably.
            List<RideRequestService.RideInput> rides =
                (List<RideRequestService.RideInput>) JSON.deserialize(
                    ridesJson,
                    List<RideRequestService.RideInput>.class
                );

            return RideRequestService.createRides(rides, accountIdOverride);

        } catch (AuraHandledException ahe) {
            throw ahe;
        } catch (Exception e) {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }
    }

    /**
     * Loads an existing parent WorkOrder and returns it shaped as a RideInput
     * so the LWC can pre-populate the Duplicate Ride form. The ride date is
     * intentionally left null.
     * @param workOrderId
     * @return RideRequestService.RideInput
     */
    @AuraEnabled(cacheable=true)
    public static RideRequestService.RideInput getRideForDuplicate(Id workOrderId) {
        try {
            return RideRequestService.getRideForDuplicate(workOrderId);
        } catch (AuraHandledException ahe) {
            throw ahe;
        } catch (Exception e) {
            throw new AuraHandledException(System.Label.ride_Err_Generic);
        }
    }
}