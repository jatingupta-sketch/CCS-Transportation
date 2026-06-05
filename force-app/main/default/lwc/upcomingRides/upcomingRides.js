import { LightningElement, api } from 'lwc';
import { NavigationMixin } from "lightning/navigation";

/* ═══════════════════════════════════════
   CUSTOM LABEL IMPORTS
   ═══════════════════════════════════════ */
import ride_UpcomingRides   from '@salesforce/label/c.ride_UpcomingRides';
import ride_RequestRide     from '@salesforce/label/c.ride_RequestRide';
import ride_ViewMobileList  from '@salesforce/label/c.ride_ViewMobileList';
import ride_ViewTable       from '@salesforce/label/c.ride_ViewTable';
import ride_PickupTime      from '@salesforce/label/c.ride_PickupTime';
import ride_PickupAddress   from '@salesforce/label/c.ride_PickupAddress';
import ride_Destination     from '@salesforce/label/c.ride_Destination';
import ride_Status          from '@salesforce/label/c.ride_Status';
import ride_VolunteerDriver from '@salesforce/label/c.ride_VolunteerDriver';
import ride_EditRide        from '@salesforce/label/c.ride_EditRide';
import ride_CancelRide      from '@salesforce/label/c.ride_CancelRide';
import ride_DuplicateRide   from '@salesforce/label/c.ride_DuplicateRide';
import ride_NoUpcomingRides from '@salesforce/label/c.ride_NoUpcomingRides';
import ride_ActionsFor      from '@salesforce/label/c.ride_ActionsFor';

/* ═══════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════ */
const STATUS_PENDING   = 'Pending';
const STATUS_DENIED    = 'Denied';
const STATUS_CONFIRMED = 'Confirmed';
const STATUS_CANCELLED = 'Cancelled';

const MIN_COL_WIDTH = 80;

/* ═══════════════════════════════════════
   MOCK DATA — replace with @wire(Apex)
   ═══════════════════════════════════════ */
const MOCK_RIDES = [
    { id: '1', pickupTime: 'Mon 88 8888, 88:88 MM', pickupAddress: '8888 Street Address, RD, City Name, Provin... Testing Long Address', destination: 'Clinic and Center Name \u2013 City', status: STATUS_PENDING,   volunteerDriver: ''          },
    { id: '2', pickupTime: 'Mon 88 8888, 88:88 MM', pickupAddress: '8888 Street Address, RD, City Name, Provin...', destination: 'Clinic and Center Name \u2013 City', status: STATUS_DENIED,    volunteerDriver: ''          },
    { id: '3', pickupTime: 'Mon 88 8888, 88:88 MM', pickupAddress: '8888 Street Address, RD, City Name, Provin...', destination: 'Clinic and Center Name \u2013 City', status: STATUS_CONFIRMED, volunteerDriver: 'Gamora T'  },
    { id: '4', pickupTime: 'Mon 88 8888, 88:88 MM', pickupAddress: '8888 Street Address, RD, City Name, Provin...', destination: 'Clinic and Center Name \u2013 City', status: STATUS_CANCELLED, volunteerDriver: ''          },
    { id: '5', pickupTime: 'Mon 88 8888, 88:88 MM', pickupAddress: '8888 Street Address, RD, City Name, Provin...', destination: 'Clinic and Center Name \u2013 City', status: STATUS_CONFIRMED, volunteerDriver: 'Peter P'   },
    { id: '6', pickupTime: 'Mon 88 8888, 88:88 MM', pickupAddress: '8888 Street Address, RD, City Name, Provin...', destination: 'Clinic and Center Name \u2013 City', status: STATUS_PENDING,   volunteerDriver: ''          },
    { id: '7', pickupTime: 'Mon 88 8888, 88:88 MM', pickupAddress: '8888 Street Address, RD, City Name, Provin...', destination: 'Clinic and Center Name \u2013 City', status: STATUS_CONFIRMED, volunteerDriver: 'Rocket R'  }
];

/* ═══════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════ */
export default class UpcomingRides extends NavigationMixin(LightningElement) {

    /* ── Public ── */
    @api recordId;
    // upcomingRides.js — add these @api props
    @api maxRows = 0;           // 0 = show all, 3 = show 3
    @api compactMode = false;   // hides Request Ride btn + title + mobile toggle
    @api hideActions = false;   // optional: hide row action column
    

    /* ── Labels ── */
    labels = {
        upcomingRides:   ride_UpcomingRides,
        requestRide:     ride_RequestRide,
        viewMobileList:  ride_ViewMobileList,
        viewTable:       ride_ViewTable,
        pickupTime:      ride_PickupTime,
        pickupAddress:   ride_PickupAddress,
        destination:     ride_Destination,
        status:          ride_Status,
        volunteerDriver: ride_VolunteerDriver,
        editRide:        ride_EditRide,
        cancelRide:      ride_CancelRide,
        duplicateRide:   ride_DuplicateRide,
        noUpcomingRides: ride_NoUpcomingRides,
        actionsFor:      ride_ActionsFor
    };

    /* ── Reactive state ── */
    rides      = [];
    columns    = [];
    sortedBy   = '';
    sortDir    = 'asc';
    viewMode   = 'table';
    _autoMode  = true;   // true = follow screen size, false = user clicked toggle

    /* ── Private resize state ── */
    _usePixelWidths  = false;
    _resizing        = false;
    _justResized     = false;
    _resizeColIndex  = -1;
    _resizeStartX    = 0;
    _resizeStartWidth = 0;
    _pendingWidth    = 0;
    _tablePixelWidth = 0;
    _onMouseMove     = null;
    _onMouseUp       = null;

    /* ═══════════════════════════════════════
       LIFECYCLE
       ═══════════════════════════════════════ */

    connectedCallback() {
        this.rides = MOCK_RIDES.map(r => ({ ...r }));
        this.columns = [
            { label: this.labels.pickupTime,      fieldName: 'pickupTime',      widthPercent: 16 },
            { label: this.labels.pickupAddress,    fieldName: 'pickupAddress',   widthPercent: 25 },
            { label: this.labels.destination,      fieldName: 'destination',     widthPercent: 25 },
            { label: this.labels.status,           fieldName: 'status',          widthPercent: 11 },
            { label: this.labels.volunteerDriver,  fieldName: 'volunteerDriver', widthPercent: 16 }
        ];

            this._checkScreenSize();
            window.addEventListener('resize', this._handleResize);

    }

    disconnectedCallback() {
        this._cleanupResize();
        window.removeEventListener('resize', this._handleResize);
    }

    /* ═══════════════════════════════════════
       VIEW TOGGLE GETTERS
       ═══════════════════════════════════════ */

    get isTableView()  { return this.viewMode === 'table'; }
    get isMobileView() { return this.viewMode === 'mobile'; }

    get toggleButtonLabel() {
        return this.viewMode === 'table' ? this.labels.viewMobileList : this.labels.viewTable;
    }

    get toggleButtonIcon() {
        return this.viewMode === 'table' ? 'utility:list' : 'utility:table';
    }

    /* ═══════════════════════════════════════
       COLUMN / RIDE GETTERS
       ═══════════════════════════════════════ */

    get columnsWithSort() {
        return this.columns.map((col, index) => {
            const isSorted = this.sortedBy === col.fieldName;
            return {
                ...col,
                index: String(index),
                thStyle: this._usePixelWidths
                    ? `width:${col.widthPx}px;min-width:${MIN_COL_WIDTH}px;`
                    : `width:${col.widthPercent}%`,
                sortIcon: isSorted && this.sortDir === 'asc'
                    ? 'utility:chevronup'
                    : 'utility:chevrondown',
                ariaSort: isSorted
                    ? (this.sortDir === 'asc' ? 'ascending' : 'descending')
                    : 'none'
            };
        });
    }

    // get displayedRides() {
    //     return this.rides.map(ride => {
    //         const actions = this._getActionsForStatus(ride.status);
    //         return {
    //             ...ride,
    //             rowClass     : this._getRowClass(ride.status),
    //             cardClass    : this._getCardClass(ride.status),
    //             statusClass  : `status-badge status-${ride.status.toLowerCase()}`,
    //             statusLabel  : ride.status === STATUS_DENIED ? 'DENIED' : ride.status,
    //             hasActions   : actions.length > 0,
    //             actions,
    //             actionAltText: `${this.labels.actionsFor} ${ride.id}`
    //         };
    //     });
    // }

    // Change displayedRides getter
    get displayedRides() {
        let rides = this.rides.map(ride => {
            const actions = this._getActionsForStatus(ride.status);
            return {
                ...ride,
                rowClass:      this._getRowClass(ride.status),
                cardClass:     this._getCardClass(ride.status),
                statusClass:   `status-badge status-${ride.status.toLowerCase()}`,
                statusLabel:   ride.status === STATUS_DENIED ? 'DENIED' : ride.status,
                hasActions:    actions.length > 0,
                actions,
                actionAltText: `${this.labels.actionsFor} ${ride.id}`
            };
        });

    // Slice if maxRows is set
    if (this.maxRows > 0) {
        rides = rides.slice(0, this.maxRows);
    }
    return rides;
}

    get hasRides() { return this.rides?.length > 0; }
    get noRides()  { return !this.hasRides; }
    get showFullHeader() { return !this.compactMode; }

    /* ═══════════════════════════════════════
       HELPERS
       ═══════════════════════════════════════ */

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

    _getCardClass(status) {
        switch (status) {
            case STATUS_DENIED:    return 'ride-card ride-card_denied';
            case STATUS_CANCELLED: return 'ride-card ride-card_cancelled';
            default:               return 'ride-card';
        }
    }

    /* ═══════════════════════════════════════
       VIEW TOGGLE
       ═══════════════════════════════════════ */

    // handleToggleView() {
    //     // ★ ADD THIS LINE — user clicked button, stop auto-detecting
    //     this._autoMode = false;

    //     this.viewMode = this.viewMode === 'table' ? 'mobile' : 'table';

    //     if (this.viewMode === 'table') {
    //         this._usePixelWidths = false;
    //         this.columns = [
    //             { label: this.labels.pickupTime,      fieldName: 'pickupTime',      widthPercent: 16 },
    //             { label: this.labels.pickupAddress,    fieldName: 'pickupAddress',   widthPercent: 25 },
    //             { label: this.labels.destination,      fieldName: 'destination',     widthPercent: 25 },
    //             { label: this.labels.status,           fieldName: 'status',          widthPercent: 11 },
    //             { label: this.labels.volunteerDriver,  fieldName: 'volunteerDriver', widthPercent: 16 }
    //         ];
    //     }

    //     this.dispatchEvent(new CustomEvent('viewchange', {
    //         detail: { viewMode: this.viewMode },
    //         bubbles: true, composed: true
    //     }));
    // }

    /* ═══════════════════════════════════════
       SORT
       ═══════════════════════════════════════ */

    handleSort(event) {
        if (this._justResized) {
            this._justResized = false;
            return;
        }

        const field = event.currentTarget.dataset.field;
        if (this.sortedBy === field) {
            this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortedBy = field;
            this.sortDir  = 'asc';
        }
        this._applySorting();
    }

    _applySorting() {
        const dir   = this.sortDir === 'asc' ? 1 : -1;
        const field = this.sortedBy;
        this.rides  = [...this.rides].sort((a, b) => {
            const va = (a[field] || '').toLowerCase();
            const vb = (b[field] || '').toLowerCase();
            return dir * va.localeCompare(vb);
        });
    }

    /* ═══════════════════════════════════════
       COLUMN RESIZE
       ═══════════════════════════════════════ */

    handleResizeStart(event) {
        event.preventDefault();
        event.stopPropagation();

        if (!this._usePixelWidths) {
            this._convertToPixelWidths();
        }

        const index = parseInt(event.currentTarget.dataset.index, 10);
        this._resizing         = true;
        this._resizeColIndex   = index;
        this._resizeStartX     = event.clientX;
        this._resizeStartWidth = this.columns[index].widthPx;

        this._onMouseMove = this._handleResizeMove.bind(this);
        this._onMouseUp   = this._handleResizeEnd.bind(this);
        document.addEventListener('mousemove', this._onMouseMove);
        document.addEventListener('mouseup',   this._onMouseUp);

        document.body.style.userSelect       = 'none';
        document.body.style.webkitUserSelect = 'none';
        document.body.style.cursor           = 'col-resize';
    }

    _convertToPixelWidths() {
        const ths   = this.template.querySelectorAll('th.sortable-th');
        const table = this.template.querySelector('.rides-table');
        this._tablePixelWidth = table.offsetWidth;

        this.columns = this.columns.map((col, i) => ({
            ...col,
            widthPx: ths[i].offsetWidth
        }));
        this._usePixelWidths = true;
    }

    _handleResizeMove(event) {
        if (!this._resizing) return;

        const delta    = event.clientX - this._resizeStartX;
        const newWidth = Math.max(MIN_COL_WIDTH, this._resizeStartWidth + delta);

        const ths = this.template.querySelectorAll('th.sortable-th');
        const th  = ths[this._resizeColIndex];
        if (th) {
            th.style.width    = newWidth + 'px';
            th.style.minWidth = MIN_COL_WIDTH + 'px';
        }

        const table       = this.template.querySelector('.rides-table');
        const widthChange = newWidth - this._resizeStartWidth;
        table.style.width = (this._tablePixelWidth + widthChange) + 'px';

        this._pendingWidth = newWidth;
    }

    _handleResizeEnd() {
        if (!this._resizing) return;
        this._resizing    = false;
        this._justResized = true;

        this.columns = this.columns.map((col, i) =>
            i === this._resizeColIndex
                ? { ...col, widthPx: this._pendingWidth }
                : { ...col }
        );

        const table = this.template.querySelector('.rides-table');
        if (table) {
            this._tablePixelWidth = table.offsetWidth;
        }

        this._resizeColIndex = -1;
        this._cleanupResize();

        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => { this._justResized = false; }, 150);
    }

    _cleanupResize() {
        if (this._onMouseMove) {
            document.removeEventListener('mousemove', this._onMouseMove);
            this._onMouseMove = null;
        }
        if (this._onMouseUp) {
            document.removeEventListener('mouseup', this._onMouseUp);
            this._onMouseUp = null;
        }
        document.body.style.userSelect       = '';
        document.body.style.webkitUserSelect = '';
        document.body.style.cursor           = '';
    }

    /* ═══════════════════════════════════════
       ROW ACTIONS
       ═══════════════════════════════════════ */

    handleRowAction(event) {
        const action = event.detail.value;
        const rideId = event.currentTarget.dataset.id;

        switch (action) {
            case 'edit':
                console.log(`[UpcomingRides] Edit ride ${rideId}`);
                break;
            case 'cancel':
                console.log(`[UpcomingRides] Cancel ride ${rideId}`);
                break;
            case 'duplicate':
                console.log(`[UpcomingRides] Duplicate ride ${rideId}`);
                break;
            default: break;
        }

        this.dispatchEvent(new CustomEvent('rideaction', {
            detail: { rideId, action },
            bubbles: true, composed: true
        }));
    }

    /* ═══════════════════════════════════════
       NAVIGATION EVENTS
       ═══════════════════════════════════════ */

    handleRideClick(event) {
        event.preventDefault();
        const rideId = event.currentTarget.dataset.id;
        this.dispatchEvent(new CustomEvent('rideselect', {
            detail: { rideId },
            bubbles: true, composed: true
        }));
    }

    handleRequestRide() {
        this.dispatchEvent(new CustomEvent('requestride', {
            bubbles: true, composed: true
        }));
        this[NavigationMixin.Navigate]({
            type: 'comm__namedPage',
            attributes: {
                name: 'Request_Ride__c',
            }
        });
    }
    /* ═══════════════════════════════════════
   AUTO-DETECT MOBILE
   ═══════════════════════════════════════ */

    _handleResize = () => {
        // Only auto-switch if user hasn't manually toggled
        if (this._autoMode) {
            this._checkScreenSize();
        }
    };

    _checkScreenSize() {
        const isMobile = window.matchMedia('(max-width: 767px)').matches;
        this.viewMode = isMobile ? 'mobile' : 'table';
    }
}