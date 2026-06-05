import { LightningElement, api } from 'lwc';

export default class RideCard extends LightningElement {
    @api cardData = {};
    @api labels = {};
    @api locationOptions = [];
    @api timeOptions = [];
    @api personalItemOptions = [];
    @api bookingPurposeOptions = [];
    @api cardIndex = 0;
    @api showDeleteButton = false;

    isDeleteConfirming = false;

    get cardClass() {
        let cls = 'ride-card';
        if (this.cardData?.isExpanded) cls += ' expanded';
        if (this.isCardInvalid) cls += ' invalid';
        return cls;
    }

    get isCollapsed() {
        return !this.cardData?.isExpanded;
    }

    get isOneWay() {
        return !this.cardData?.isRoundTrip;
    }

    get cardTitle() {
        const num = (this.cardIndex || 0) + 1;
        return `${this.labels?.ridePrefix || 'Ride'} ${num}`;
    }

    get chevronIcon() {
        return this.cardData?.isExpanded ? 'utility:chevronup' : 'utility:chevrondown';
    }

    get dateTimeMode() {
        return this.cardData?.isRoundTrip ? 'roundTrip' : 'oneWay';
    }

    /* ── Status dot ── */
    get statusDotClass() {
        const status = this._computeStatus();
        return `status-dot status-${status}`;
    }

    get statusTitle() {
        const status = this._computeStatus();
        if (status === 'valid') return 'Complete';
        if (status === 'invalid') return 'Has errors';
        return 'Incomplete';
    }

    get isCardInvalid() {
        return this._computeStatus() === 'invalid';
    }

    get tripDirectionIcon() {
        return this.cardData?.isRoundTrip
            ? 'utility:sync'
            : 'utility:forward';
    }

    _computeStatus() {
        const errors = this.cardData?.validationErrors;
        if (errors && Object.keys(errors).length > 0) {
            return 'invalid';
        }

        const c = this.cardData;
        if (!c) return 'incomplete';

        const hasLocations = c.pickupLocationId && c.destinationLocationId;
        const hasDate = c.rideDate;
        const hasTime = c.isRoundTrip
            ? (c.appointmentStartTime && c.approximateEndTime)
            : (c.appointmentStartTime || c.approximateEndTime);

        if (hasLocations && hasDate && hasTime) return 'valid';
        return 'incomplete';
    }

    /* ── Summary getters for collapsed view ── */
    get summaryPickupLabel() {
        if (this.cardData?.pickupLocationLabel) return this.cardData.pickupLocationLabel;

        const id = this.cardData?.pickupLocationId;
        if (!id) return '—';

        const loc = this.locationOptions.find(o => o.value === id);
        return loc ? loc.label : '—';
    }

    get summaryDestinationLabel() {
        if (this.cardData?.destinationLocationLabel) return this.cardData.destinationLocationLabel;

        const id = this.cardData?.destinationLocationId;
        if (!id) return '—';

        const loc = this.locationOptions.find(o => o.value === id);
        return loc ? loc.label : '—';
    }

    get summaryDateLabel() {
        return this.cardData?.rideDate || '—';
    }

    get summaryTimeFieldLabel() {
        if (this.cardData?.destinationIsHome) {
            return this.labels?.approximateEnd || 'Approximate End';
        }
        return this.labels?.appointmentStart || 'Appointment Start';
    }

    get summaryTimeLabel() {
        const val = this.cardData?.destinationIsHome
            ? this.cardData?.approximateEndTime
            : this.cardData?.appointmentStartTime;

        return this._getTimeLabel(val) || '—';
    }

    get summaryStartTime() {
        return this._getTimeLabel(this.cardData?.appointmentStartTime) || '—';
    }

    get summaryEndTime() {
        return this._getTimeLabel(this.cardData?.approximateEndTime) || '—';
    }

    get bookingSummary() {
        const selected = this.cardData?.bookingPurposes || [];
        if (!selected.length) return ['—'];

        const mapped = selected.map(value => {
            const opt = this.bookingPurposeOptions.find(o => o.value === value);
            return opt ? opt.label : value;
        });

        if (mapped.length <= 2) {
            return mapped;
        }

        return [
            mapped[0],
            mapped[1],
            `+${mapped.length - 2}`
        ];
    }

    _getTimeLabel(value) {
        if (!value) return null;
        const t = this.timeOptions?.find(o => o.value === value);
        return t ? t.label : value;
    }

    /* ── Event handlers ── */
    handleHeaderClick(event) {
        if (event.target.closest('.delete-btn') || event.target.closest('.toggle-switch')) {
            return;
        }

        this.dispatchEvent(new CustomEvent('cardtoggle', {
            detail: { cardId: this.cardData.id }
        }));
    }

    stopPropagation(event) {
        event.stopPropagation();
    }

    // handleRoundTripToggle(event) {
    //     event.stopPropagation();
    //     this._dispatchFieldChange('isRoundTrip', event.target.checked);
    // }
    handleRoundTripToggle(event) {
        event.stopPropagation();

        const isRoundTrip = event.target.checked;

        // Reset time fields on toggle (both directions)
        this.dispatchEvent(new CustomEvent('fieldchange', {
            detail: {
                cardId: this.cardData.id,
                updates: {
                    isRoundTrip: isRoundTrip,
                    appointmentStartTime: '',
                    approximateEndTime: ''
                }
            }
        }));
    }

    handleLocationChange(event) {
        const { fieldId, value, isHome, label } = event.detail;
        const updates = {};

        if (fieldId === 'pickupLocation') {
            updates.pickupLocationId = value;
            updates.pickupLocationLabel = label;
            updates.pickupIsHome = isHome;
        } else if (fieldId === 'destinationLocation') {
            updates.destinationLocationId = value;
            updates.destinationLocationLabel = label;
            updates.destinationIsHome = isHome;
        }

        this.dispatchEvent(new CustomEvent('fieldchange', {
            detail: {
                cardId: this.cardData.id,
                updates
            }
        }));
    }

    handleDateTimeChange(event) {
        const { field, value } = event.detail;

        const fieldMap = {
            date: 'rideDate',
            startTime: 'appointmentStartTime',
            endTime: 'approximateEndTime'
        };

        const cardField = fieldMap[field];
        if (cardField) {
            this._dispatchFieldChange(cardField, value);
        }
    }

    handleMultiSelectChange(event) {
        const { fieldName, selectedValues } = event.detail;
        this._dispatchFieldChange(fieldName, selectedValues);
    }

    _dispatchFieldChange(fieldName, value) {
        this.dispatchEvent(new CustomEvent('fieldchange', {
            detail: {
                cardId: this.cardData.id,
                updates: { [fieldName]: value }
            }
        }));
    }

    /* ── Delete flow ── */
    handleDeleteClick(event) {
        event.stopPropagation();
        this.isDeleteConfirming = true;
    }

    handleCancelDelete(event) {
        event.stopPropagation();
        this.isDeleteConfirming = false;
    }

    handleConfirmDelete(event) {
        event.stopPropagation();
        this.isDeleteConfirming = false;
        this.dispatchEvent(new CustomEvent('deletecard', {
            detail: { cardId: this.cardData.id }
        }));
    }
}