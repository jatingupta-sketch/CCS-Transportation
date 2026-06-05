import { LightningElement } from 'lwc';
import { NavigationMixin } from 'lightning/navigation';

/* ═══════════════════════════════════════
   CUSTOM LABEL IMPORTS
   ═══════════════════════════════════════ */
import ride_RequestRide           from '@salesforce/label/c.ride_RequestRide';
import ride_SystemAlert           from '@salesforce/label/c.ride_SystemAlert';
import ride_MyNextRideRequest     from '@salesforce/label/c.ride_MyNextRideRequest';
import ride_UpcomingRideRequests  from '@salesforce/label/c.ride_UpcomingRideRequests';
import ride_ViewEmptyState        from '@salesforce/label/c.ride_ViewEmptyState';
import ride_NoNextRide            from '@salesforce/label/c.ride_NoNextRide';
import ride_NoUpcomingRequests    from '@salesforce/label/c.ride_NoUpcomingRequests';
import ride_PickupTime            from '@salesforce/label/c.ride_PickupTime';
import ride_PickupAddress         from '@salesforce/label/c.ride_PickupAddress';
import ride_Destination           from '@salesforce/label/c.ride_Destination';
import ride_Status                from '@salesforce/label/c.ride_Status';
import ride_VolunteerDriver       from '@salesforce/label/c.ride_VolunteerDriver';
import ride_EditRide              from '@salesforce/label/c.ride_EditRide';
import ride_CancelRide            from '@salesforce/label/c.ride_CancelRide';
import ride_DuplicateRide         from '@salesforce/label/c.ride_DuplicateRide';
import ride_ActionsFor            from '@salesforce/label/c.ride_ActionsFor';
import ride_AppointmentStart      from '@salesforce/label/c.ride_AppointmentStart';
import ride_ApproximateEnd        from '@salesforce/label/c.ride_ApproximateEnd';
import ride_RideRequestStatus     from '@salesforce/label/c.ride_RideRequestStatus';

/* ═══════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════ */
const STATUS_PENDING   = 'Pending';
const STATUS_DENIED    = 'Denied';
const STATUS_CONFIRMED = 'Confirmed';
const STATUS_CANCELLED = 'Cancelled';

/* ═══════════════════════════════════════
   MOCK DATA
   ═══════════════════════════════════════ */
const MOCK_NEXT_RIDE = {
    id: '1',
    volunteerDriver: 'Jane S',
    driverPhoto: null,
    appointmentStart: 'Mon 88 8888, 88:88 MM',
    appointmentStartDate: '2026-07-15T09:00:00Z',   // ← ADD THIS LINE
    pickupAddress: '8888 Street Address, RD, City Name, Province, M8M 8M8',
    rideRequestStatus: 'Confirmed',
    approximateEnd: 'Mon 88 8888, 88:88 MM',
    destination: 'BC Cancer – Vancouver'
};

const MOCK_UPCOMING = [
    { id: '1', pickupTime: 'Mon 88 8888, 88:88 MM', pickupAddress: '8888 Street Address, RD, City Name, Provin...', destination: 'BC Cancer \u2013 Vancouver', status: STATUS_CONFIRMED, volunteerDriver: 'Gamora T'  },
    { id: '2', pickupTime: 'Mon 88 8888, 88:88 MM', pickupAddress: '8888 Street Address, RD, City Name, Provin...', destination: 'BC Cancer \u2013 Vancouver', status: STATUS_DENIED,    volunteerDriver: ''          },
    { id: '3', pickupTime: 'Mon 88 8888, 88:88 MM', pickupAddress: '8888 Street Address, RD, City Name, Provin...', destination: 'BC Cancer \u2013 Vancouver', status: STATUS_PENDING,   volunteerDriver: ''          }
];

const ALERT_MESSAGE = 'Fringilla pretium nisl magna scelerisque hendrerit mattis leo vivamus augue cras in enim nisl amet urna mus odio urna malesuada.';

/* ═══════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════ */
export default class HomePage extends NavigationMixin(LightningElement) {

    /* ── Labels ── */
    labels = {
        requestRide:          ride_RequestRide,
        systemAlert:          ride_SystemAlert,
        myNextRideRequest:    ride_MyNextRideRequest,
        upcomingRideRequests: ride_UpcomingRideRequests,
        viewEmptyState:       ride_ViewEmptyState,
        noNextRide:           ride_NoNextRide,
        noUpcomingRequests:   ride_NoUpcomingRequests,
        pickupTime:           ride_PickupTime,
        pickupAddress:        ride_PickupAddress,
        destination:          ride_Destination,
        status:               ride_Status,
        volunteerDriver:      ride_VolunteerDriver,
        editRide:             ride_EditRide,
        cancelRide:           ride_CancelRide,
        duplicateRide:        ride_DuplicateRide,
        actionsFor:           ride_ActionsFor,
        appointmentStart:     ride_AppointmentStart,
        approximateEnd:       ride_ApproximateEnd,
        rideRequestStatus:    ride_RideRequestStatus
    };

    /* ── State ── */
    alertMessage = ALERT_MESSAGE;
    nextRideData = {};
    upcomingRides = [];
    sortedBy = '';
    sortDir = 'asc';
    _showEmptyState = false;

    /* ── Lifecycle ── */
    connectedCallback() {
        this.nextRideData = { ...MOCK_NEXT_RIDE };
        this.upcomingRides = MOCK_UPCOMING.map(r => ({ ...r }));
    }

    /* ── Columns ── */
    get columns() {
        return [
            { label: this.labels.pickupTime,      fieldName: 'pickupTime',      widthPercent: 18 },
            { label: this.labels.pickupAddress,    fieldName: 'pickupAddress',   widthPercent: 24 },
            { label: this.labels.destination,      fieldName: 'destination',     widthPercent: 24 },
            { label: this.labels.status,           fieldName: 'status',          widthPercent: 14 },
            { label: this.labels.volunteerDriver,  fieldName: 'volunteerDriver', widthPercent: 14 }
        ];
    }

    get columnsWithSort() {
        return this.columns.map((col, index) => {
            const isSorted = this.sortedBy === col.fieldName;
            return {
                ...col,
                index: String(index),
                thStyle: `width:${col.widthPercent}%`,
                sortIcon: isSorted && this.sortDir === 'asc'
                    ? 'utility:chevronup'
                    : 'utility:chevrondown'
            };
        });
    }

    /* ── Rides ── */
    get displayedRides() {
        return this.upcomingRides.map(ride => {
            const actions = this._getActionsForStatus(ride.status);
            return {
                ...ride,
                rowClass:      this._getRowClass(ride.status),
                statusClass:   `status-badge status-${ride.status.toLowerCase()}`,
                statusLabel:   ride.status === STATUS_DENIED ? 'DENIED' : ride.status,
                hasActions:    actions.length > 0,
                actions,
                actionAltText: `${this.labels.actionsFor} ${ride.id}`
            };
        });
    }

    get hasNextRide() { return this.nextRideData?.id && !this._showEmptyState; }
    get noNextRide() { return !this.hasNextRide; }
    get hasUpcomingRides() { return this.upcomingRides?.length > 0 && !this._showEmptyState; }
    get noUpcomingRides() { return !this.hasUpcomingRides; }
    get showViewEmptyState() { return this.upcomingRides?.length > 0; }

    /* ── Helpers ── */
    _getActionsForStatus(status) {
        switch (status) {
            case STATUS_PENDING:
                return [
                    { label: this.labels.editRide,   value: 'edit'   },
                    { label: this.labels.cancelRide,  value: 'cancel' }
                ];
            case STATUS_DENIED:
                return [
                    { label: this.labels.duplicateRide, value: 'duplicate' }
                ];
            case STATUS_CONFIRMED:
                return [
                    { label: this.labels.cancelRide,    value: 'cancel'    },
                    { label: this.labels.duplicateRide,  value: 'duplicate' }
                ];
            default:
                return [];
        }
    }

    _getRowClass(status) {
        switch (status) {
            case STATUS_DENIED:    return 'ride-row denied-row';
            case STATUS_CANCELLED: return 'ride-row cancelled-row';
            default:               return 'ride-row';
        }
    }

    /* ── Sort ── */
    handleSort(event) {
        const field = event.currentTarget.dataset.field;
        if (this.sortedBy === field) {
            this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortedBy = field;
            this.sortDir  = 'asc';
        }
        const dir = this.sortDir === 'asc' ? 1 : -1;
        this.upcomingRides = [...this.upcomingRides].sort((a, b) => {
            const va = (a[field] || '').toLowerCase();
            const vb = (b[field] || '').toLowerCase();
            return dir * va.localeCompare(vb);
        });
    }

    /* ── Event Handlers ── */
    handleAlertDismiss() {
        console.log('[HomePage] Alert dismissed');
    }

    handleRequestRide() {
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: 'Request_Ride__c' }
        });
    }

    handleNextRideClick(event) {
        const rideId = event.detail.rideId;
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: 'Upcoming_Rides__c' },
            state: { recordId: rideId }
        });
    }

    handleEditNextRide(event) {
        const rideId = event.detail.rideId;
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: 'Upcoming_Rides__c' },
            state: { recordId: rideId }
        });
    }

    handleCancelNextRide(event) {
        console.log('[HomePage] Cancel next ride:', event.detail.rideId);
    }

    handleRideClick(event) {
        event.preventDefault();
        const rideId = event.currentTarget.dataset.id;
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: { name: 'Upcoming_Rides__c' },
            state: { recordId: rideId }
        });
    }

    handleRowAction(event) {
        const action = event.detail.value;
        const rideId = event.currentTarget.dataset.id;
        console.log(`[HomePage] Action: ${action}, Ride: ${rideId}`);

        if (action === 'edit') {
            this[NavigationMixin.Navigate]({
                type: 'comm__namedPage',
                attributes: { name: 'Upcoming_Rides__c' },
                state: { recordId: rideId }
            });
        }
    }

    handleViewEmptyState() {
        this._showEmptyState = !this._showEmptyState;
    }
}