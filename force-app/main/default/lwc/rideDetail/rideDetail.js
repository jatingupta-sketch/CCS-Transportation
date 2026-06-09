import { LightningElement, api, wire } from 'lwc';
import { CurrentPageReference, NavigationMixin } from 'lightning/navigation';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

/* ═══════════════════════════════════════
   CUSTOM LABEL IMPORTS
   ═══════════════════════════════════════ */
import ride_BackToUpcoming from '@salesforce/label/c.ride_BackToUpcoming';
import ride_OutgoingTrip from '@salesforce/label/c.ride_OutgoingTrip';
import ride_ReturnTrip from '@salesforce/label/c.ride_ReturnTrip';
import ride_WorkOrder from '@salesforce/label/c.ride_WorkOrder';
import ride_CancelRide from '@salesforce/label/c.ride_CancelRide';
import ride_DuplicateRide from '@salesforce/label/c.ride_DuplicateRide';
import ride_EditRide from '@salesforce/label/c.ride_EditRide';
import ride_ContactMessage from '@salesforce/label/c.ride_ContactMessage';
import ride_ContactSpecialists from '@salesforce/label/c.ride_ContactSpecialists';
import ride_AppointmentStart from '@salesforce/label/c.ride_AppointmentStart';
import ride_ApproximateEnd from '@salesforce/label/c.ride_ApproximateEnd';
import ride_PickupAddress from '@salesforce/label/c.ride_PickupAddress';
import ride_Destination from '@salesforce/label/c.ride_Destination';
import ride_RideRequestStatus from '@salesforce/label/c.ride_RideRequestStatus';
import ride_LuggageAids from '@salesforce/label/c.ride_LuggageAids';
import ride_ReasonForRide from '@salesforce/label/c.ride_ReasonForRide';
import ride_MandatoryEscort from '@salesforce/label/c.ride_MandatoryEscort';
import ride_VolunteerDriver from '@salesforce/label/c.ride_VolunteerDriver';
import ride_Vehicle from '@salesforce/label/c.ride_Vehicle';
import ride_LicensePlate from '@salesforce/label/c.ride_LicensePlate';
import ride_PersonalItems from '@salesforce/label/c.ride_PersonalItems';
import ride_BackToRides from '@salesforce/label/c.ride_BackToRides';

/* ═══════════════════════════════════════
   MOCK DATA — single source for testing
   Change date below to test 3-day rule:
   - Far future (>3 days)  → buttons show
   - Within 3 days         → buttons hide + contact msg shows
   ═══════════════════════════════════════ */
const MOCK_DATA = {
    workOrderNumber: '888888',
    date: 'Mon 88 8888',
    status: 'Confirmed',   // Change to 'Confirmed' / 'Imminent' / 'Completed' for testing
    outgoing: {
        pickupAddress: '8888 Street Address, RD, City Name, Province, M8M 8M8',
        destination: 'Clinic and Center Name \u2013 City',
        rideRequestStatus: 'Confirmed',
        appointmentStart: 'Mon 88 8888, 88:88 MM',
        appointmentStartDate: '2026-07-15T09:00:00Z',   // 15+ days out → buttons visible
        approximateEnd: 'Mon 88 8888, 88:88 MM',
        luggageAids: 'Walker (Folding)',
        reasonForRide: 'Biopsy, Testing',
        mandatoryEscort: '1',
        volunteerDriver: 'Testing',
        driverPhoto: null,
        vehicle: 'AP99BU08123',
        licensePlate: '23763311',
        personalItems: '2'
    },
    returnTrip: {
        pickupAddress: '8888 Street Address, RD, City Name, Province, M8M 8M8',
        destination: 'Clinic and Center Name \u2013 City',
        rideRequestStatus: 'Confirmed',
        appointmentStart: 'Mon 88 8888, 88:88 MM',
        appointmentStartDate: '2026-07-15T15:00:00Z',
        approximateEnd: 'Mon 88 8888, 88:88 MM',
        luggageAids: 'Walker (Folding)',
        reasonForRide: 'Biopsy, Testing',
        mandatoryEscort: '1',
        volunteerDriver: 'Testing',
        driverPhoto: null,
        vehicle: 'AP99BU08123',
        licensePlate: '23763311',
        personalItems: '1'
    }
};

export default class RideDetail extends NavigationMixin(LightningElement) {
    @api recordId;

    data = {};
    isEditMode = false;
    @api isDuplicating = false;

    labels = {
        backToUpcoming: ride_BackToUpcoming,
        backToRides: ride_BackToRides,
        outgoingTrip: ride_OutgoingTrip,
        returnTrip: ride_ReturnTrip,
        workOrder: ride_WorkOrder,
        cancelRide: ride_CancelRide,
        duplicateRide: ride_DuplicateRide,
        editRide: ride_EditRide,
        contactMessage: ride_ContactMessage,
        contactSpecialists: ride_ContactSpecialists,
        appointmentStart: ride_AppointmentStart,
        approximateEnd: ride_ApproximateEnd,
        pickupAddress: ride_PickupAddress,
        destination: ride_Destination,
        rideRequestStatus: ride_RideRequestStatus,
        luggageAids: ride_LuggageAids,
        reasonForRide: ride_ReasonForRide,
        mandatoryEscort: ride_MandatoryEscort,
        volunteerDriver: ride_VolunteerDriver,
        vehicle: ride_Vehicle,
        licensePlate: ride_LicensePlate,
        personalItems: ride_PersonalItems
    };

    /* ── Context detection (Past vs Upcoming) ── */
    // @wire(CurrentPageReference)
    // handlePageRef(pageRef) {
    //     if (pageRef && pageRef.attributes && pageRef.attributes.recordId) {
    //         this.recordId = pageRef.attributes.recordId;
    //     }
    // }
    @wire(CurrentPageReference)
    handlePageRef(pageRef) {
        if (pageRef) {
            this.recordId =
                pageRef?.state?.recordId ||
                pageRef?.attributes?.recordId ||
                this.recordId;
        }
    }

    connectedCallback() {
        // TODO: replace with @wire Apex using this.recordId
        this.data = JSON.parse(JSON.stringify(MOCK_DATA));

        if (this.shouldForcePastRideHighlight) {
            this._highlightPastRidesTab();
            this._watchForNavigation();
        }


    }


    get shouldForcePastRideHighlight() {
        return this.data?.status === 'Completed';
    }



    get backLabel() {
        return this.data?.status === 'Completed'
            ? this.labels.backToRides
            : this.labels.backToUpcoming;
    }





    disconnectedCallback() {
        // Clean up when leaving the detail page
        this._removeHighlight();
        this._stopWatching();
    }


    _highlightPastRidesTab() {
        // Wait briefly for nav to render, then highlight
        this._highlightTimeout = setTimeout(() => {
            this._applyHighlight();
        }, 200);

        // Fallback: use MutationObserver if nav not yet rendered
        this._navObserver = new MutationObserver(() => {
            if (this._applyHighlight()) {
                this._navObserver.disconnect();
                this._navObserver = null;
            }
        });
        this._navObserver.observe(document.body, { childList: true, subtree: true });

        // Safety: stop observing after 5 seconds
        setTimeout(() => {
            if (this._navObserver) {
                this._navObserver.disconnect();
                this._navObserver = null;
            }
        }, 5000);
    }

    // _applyHighlight() {
    //     const pastRidesLink = document.querySelector(
    //         '.comm-navigation__top-level-item-link[href="/s/past-rides"]'
    //     );
    //     if (pastRidesLink && !pastRidesLink.classList.contains('comm-navigation__top-level-item-link--active')) {
    //         pastRidesLink.classList.add('comm-navigation__top-level-item-link--active');
    //         pastRidesLink.setAttribute('data-woh-forced-active', 'true');
    //         return true;
    //     }
    //     return pastRidesLink !== null;
    // }
    // _applyHighlight() {
    //     const pastRidesLink = document.querySelector(
    //         '.comm-navigation__top-level-item-link[href="/s/past-rides"]'
    //     );

    //     if (!pastRidesLink) {
    //         return false;
    //     }

    //     // Remove active class from any currently active top nav item
    //     const activeLinks = document.querySelectorAll('.comm-navigation__top-level-item-link--active');
    //     activeLinks.forEach(link => {
    //         if (link !== pastRidesLink) {
    //             link.classList.remove('comm-navigation__top-level-item-link--active');
    //             link.removeAttribute('data-woh-forced-active');
    //         }
    //     });

    //     // Force Past Rides active
    //     if (!pastRidesLink.classList.contains('comm-navigation__top-level-item-link--active')) {
    //         pastRidesLink.classList.add('comm-navigation__top-level-item-link--active');
    //     }

    //     pastRidesLink.setAttribute('data-woh-forced-active', 'true');
    //     return true;
    // }
    _applyHighlight() {
        const pastRidesLink = document.querySelector(
            '.comm-navigation__top-level-item-link[href="/s/past-rides"]'
        );

        if (!pastRidesLink) return false;

        // Remove active from others
        const activeLinks = document.querySelectorAll(
            '.comm-navigation__top-level-item-link--active'
        );

        activeLinks.forEach(link => {
            if (link !== pastRidesLink) {
                link.classList.remove('comm-navigation__top-level-item-link--active');
            }
        });

        // Force Past active
        pastRidesLink.classList.add('comm-navigation__top-level-item-link--active');

        return true;
    }
    _watchForNavigation() {
        // Listen for clicks on OTHER nav items to remove highlight
        this._navClickHandler = (event) => {
            const clickedLink = event.target.closest('.comm-navigation__top-level-item-link');
            if (clickedLink && clickedLink.getAttribute('href') !== '/s/past-rides') {
                // User clicked a different tab — remove our forced highlight
                this._removeHighlight();
            }
        };
        document.addEventListener('click', this._navClickHandler, true);
    }

    _removeHighlight() {
        if (this._highlightTimeout) {
            clearTimeout(this._highlightTimeout);
            this._highlightTimeout = null;
        }

        const forcedLinks = document.querySelectorAll('[data-woh-forced-active="true"]');
        forcedLinks.forEach(link => {
            link.classList.remove('comm-navigation__top-level-item-link--active');
            link.removeAttribute('data-woh-forced-active');
        });
    }

    _stopWatching() {
        if (this._navObserver) {
            this._navObserver.disconnect();
            this._navObserver = null;
        }
        if (this._navClickHandler) {
            document.removeEventListener('click', this._navClickHandler, true);
            this._navClickHandler = null;
        }
    }



    /* ═══════════════════════════════════════
       BUTTON VISIBILITY — Status + 3-Day Rule
       ═══════════════════════════════════════ */

    get showEditButton() {
        const editableStatuses = ['Pending', 'Confirmed'];
        return editableStatuses.includes(this.data?.status) && this._isMoreThan3DaysAway();
    }

    get showCancelButton() {
        const cancellableStatuses = ['Pending', 'Confirmed'];
        return cancellableStatuses.includes(this.data?.status) && this._isMoreThan3DaysAway();
    }

    get showDuplicateButton() {
        return true;  // Always visible per user story
    }

    /**
     * Show contact specialists message when active ride has buttons hidden
     * (i.e. within 3 days of appointment but not yet Completed/Cancelled)
     */
    get showContactMessage() {
        const activeStatus = ['Pending', 'Confirmed', 'Imminent'].includes(this.data?.status);
        return activeStatus && !this._isMoreThan3DaysAway();
    }

    /* ── Driver info — hidden on Pending, shown for Confirmed/Imminent/Completed ── */
    get showDriverInfo() {
        return this.data?.status !== 'Pending';
    }

    /* ── Edit icons (inline edit) — only Pending + edit mode ── */
    get showEditIcons() {
        return this.data?.status === 'Pending' && this.isEditMode;
    }

    /* ═══════════════════════════════════════
       LAYOUT GETTERS
       ═══════════════════════════════════════ */

    get isRoundTrip() {
        return this.data?.returnTrip != null;
    }

    get outgoingColumnClass() {
        return this.isRoundTrip
            ? 'slds-col slds-size_1-of-1 slds-medium-size_6-of-12'
            : 'slds-col slds-size_1-of-1';
    }

    get summaryFields() {
        const o = this.data?.outgoing || {};
        return [
            { label: this.labels.appointmentStart, value: o.appointmentStart || '\u2014' },
            { label: this.labels.rideRequestStatus, value: this.data?.status || '\u2014' },
            { label: this.labels.luggageAids, value: o.luggageAids || '\u2014' },
            { label: this.labels.destination, value: o.destination || '\u2014' }
        ];
    }

    /* ═══════════════════════════════════════
       3-DAY RULE HELPER
       ═══════════════════════════════════════ */

    _isMoreThan3DaysAway() {
        const dateStr = this.data?.outgoing?.appointmentStartDate;
        if (!dateStr) return false;

        const rideDate = new Date(dateStr);
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

        return rideDate > threeDaysFromNow;
    }

    /* ═══════════════════════════════════════
       EVENT HANDLERS
       ═══════════════════════════════════════ */

    // handleBack() {
    //     this.dispatchEvent(new CustomEvent('back'));
    // }

    // handleBack() {
    //     const pageName = this.shouldForcePastRideHighlight ? 'Past_Rides__c' : 'Upcoming_Rides__c';

    //     this[NavigationMixin.Navigate]({
    //         type: 'comm__namedPage',
    //         attributes: {
    //             name: pageName
    //         }
    //     });
    // }

    handleBack() {
        const targetUrl = this.data?.status === 'Completed'
            ? '/s/past-rides'
            : '/upcoming-rides';

        this[NavigationMixin.Navigate]({
            type: 'standard__webPage',
            attributes: {
                url: targetUrl
            }
        });
    }

    handleEditRide() {
        this.isEditMode = !this.isEditMode;
    }

    handleCancelRide() {
        // TODO: Apex call to update status -> 'Cancelled'
        console.log('[RideDetail] Cancel ride:', this.recordId);
    }

    // handleDuplicateRide() {
    //     // TODO: Navigate to Request Ride tab with pre-filled data
    //     console.log('[RideDetail] Duplicate ride:', this.recordId);
    // }


    handleDuplicateRide() {
        if (!this.recordId || this.isDuplicating) return;

        this.isDuplicating = true;

        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: 'Request_Ride__c' },  // 🔧 use your actual page API name
            state: {
                duplicateFrom: this.recordId
            }
        });
    }


    handleFieldEdit(event) {
        console.log('[RideDetail] Edit field:', event.detail.fieldName, event.detail.trip);
    }
    _showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({ title, message, variant })
        );
    }

    handleCancelLeg(event) {
        const legKey = event.detail.legKey;
        console.log('🚨 Cancel Leg requested:', legKey);

        // TODO Phase 2: call Apex to cancel the matching child Work Order
        this._showToast(
            'Cancel Request',
            `Cancel requested for ${legKey === 'outgoing' ? 'Outgoing' : 'Return'} Trip`,
            'info'
        );
    }
}