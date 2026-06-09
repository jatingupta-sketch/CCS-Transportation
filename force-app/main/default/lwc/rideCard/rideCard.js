import { LightningElement, api } from 'lwc';

export default class RideCard extends LightningElement {

    /* ───────────────────────────────
       Parent-provided data (DO NOT mock)
       ─────────────────────────────── */
    @api cardData = {};
    @api labels = {};
    @api locationOptions = [];
    @api timeOptions = [];
    @api personalItemOptions = [];
    @api bookingPurposeOptions = [];
    @api cardIndex = 0;
    @api showDeleteButton = false;
    @api isLoadingLocations = false;

    /* ───────────────────────────────
       Local UI-only state
       ─────────────────────────────── */
    isDeleteConfirming = false;

    /* ───────────────────────────────
       Computed UI Getters
       ─────────────────────────────── */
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
        return `${this.labels?.ridePrefix || 'Request'} ${num}`;
    }

    get chevronIcon() {
        return this.cardData?.isExpanded
            ? 'utility:chevronup'
            : 'utility:chevrondown';
    }

    // get dateTimeMode() {
    //     return this.cardData?.isRoundTrip ? 'roundTrip' : 'oneWay';
    // }

    get dateTimeMode() {
        if (this.cardData?.isRoundTrip) {
            return 'roundTrip';
        }

        

        const pickupIsHome = this.cardData?.pickupIsHome === true;
        const destinationIsHome = this.cardData?.destinationIsHome === true;

        // Home → Hospital ⇒ show Start Time
        if (pickupIsHome && !destinationIsHome) {
            return 'oneWayStart';
        }
        // Hospital → Home ⇒ show End Time
        if (!pickupIsHome && destinationIsHome) {
            return 'oneWayEnd';
        }
        // Default fallback
        return 'oneWayStart';
    }


_computeMode() {
    if (this.cardData?.isRoundTrip) return 'roundTrip';
    const pickupIsHome      = this.cardData?.pickupIsHome === true;
    const destinationIsHome = this.cardData?.destinationIsHome === true;
    if (pickupIsHome && !destinationIsHome) return 'oneWayStart';
    if (!pickupIsHome && destinationIsHome) return 'oneWayEnd';
    return 'oneWayStart';
}


    get tripDirectionIcon() {
        return this.cardData?.isRoundTrip
            ? 'utility:sync'
            : 'utility:forward';
    }

    get statusDotClass() {
        return `status-dot status-${this._computeStatus()}`;
    }

    get statusTitle() {
        switch (this._computeStatus()) {
            case 'valid': return this.labels?.statusComplete || 'Complete';
            case 'invalid': return this.labels?.statusHasErrors || 'Has errors';
            default: return this.labels?.statusIncomplete || 'Incomplete';
        }
    }

    get isCardInvalid() {
        return this._computeStatus() === 'invalid';
    }

    /* ───────────────────────────────
       Status Calculation (UI only)
       ─────────────────────────────── */
    // _computeStatus() {
    //     const errors = this.cardData?.validationErrors;
    //     if (errors && Object.keys(errors).length > 0) return 'invalid';

    //     const c = this.cardData;
    //     if (!c) return 'incomplete';

    //     const hasLocations = c.pickupLocationId && c.destinationLocationId;
    //     const hasDate = c.rideDate;
    //     const hasTime = c.isRoundTrip
    //         ? (c.appointmentStartTime && c.approximateEndTime)
    //         : (c.appointmentStartTime || c.approximateEndTime);

    //     return hasLocations && hasDate && hasTime ? 'valid' : 'incomplete';
    // }
    _computeStatus() {
        const errors = this.cardData?.validationErrors;
        if (errors && Object.keys(errors).length > 0) return 'invalid';

        const c = this.cardData;
        if (!c) return 'incomplete';

        const hasLocations = c.pickupLocationId && c.destinationLocationId;
        const hasDate = c.rideDate;

        let hasTime;
        if (c.isRoundTrip) {
            hasTime = c.appointmentStartTime && c.approximateEndTime;
        } else {
            // 🆕 Direction-aware
            const pickupIsHome = c.pickupIsHome === true;
            const destinationIsHome = c.destinationIsHome === true;

            if (pickupIsHome && !destinationIsHome) {
                hasTime = !!c.appointmentStartTime;        // Home → Hospital
            } else if (!pickupIsHome && destinationIsHome) {
                hasTime = !!c.approximateEndTime;          // Hospital → Home
            } else {
                hasTime = !!(c.appointmentStartTime || c.approximateEndTime);
            }
        }

        return hasLocations && hasDate && hasTime ? 'valid' : 'incomplete';
    }

    /* ───────────────────────────────
       Collapsed Summary Getters
       ─────────────────────────────── */
    get summaryPickupLabel() {
        return this._resolveLocationLabel(
            this.cardData?.pickupLocationId,
            this.cardData?.pickupLocationLabel
        );
    }

    get summaryDestinationLabel() {
        return this._resolveLocationLabel(
            this.cardData?.destinationLocationId,
            this.cardData?.destinationLocationLabel
        );
    }

    get summaryDateLabel() {
        return this.cardData?.rideDate || '—';
    }

    // get summaryTimeFieldLabel() {
    //     if (this.cardData?.destinationIsHome) {
    //         return this.labels?.approximateEnd || 'Approximate End';
    //     }
    //     return this.labels?.appointmentStart || 'Appointment Start';
    // }
    get summaryTimeFieldLabel() {
        const pickupIsHome = this.cardData?.pickupIsHome === true;
        const destinationIsHome = this.cardData?.destinationIsHome === true;

        // Hospital → Home ⇒ show "Approximate End"
        if (!pickupIsHome && destinationIsHome) {
            return this.labels?.approximateEnd || 'Approximate End';
        }
        // Home → Hospital (or default) ⇒ show "Appointment Start"
        return this.labels?.appointmentStart || 'Appointment Start';
    }

    // get summaryTimeLabel() {
    //     const val = this.cardData?.destinationIsHome
    //         ? this.cardData?.approximateEndTime
    //         : this.cardData?.appointmentStartTime;
    //     return this._getTimeLabel(val) || '—';
    // }
    get summaryTimeLabel() {
        const pickupIsHome = this.cardData?.pickupIsHome === true;
        const destinationIsHome = this.cardData?.destinationIsHome === true;

        let val;
        if (!pickupIsHome && destinationIsHome) {
            val = this.cardData?.approximateEndTime;       // Hospital → Home
        } else {
            val = this.cardData?.appointmentStartTime;     // Home → Hospital or default
        }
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

        const mapped = selected.map(v => {
            const opt = this.bookingPurposeOptions.find(o => o.value === v);
            return opt ? opt.label : v;
        });

        return mapped.length <= 2
            ? mapped
            : [mapped[0], mapped[1], `+${mapped.length - 2}`];
    }

    _resolveLocationLabel(id, fallbackLabel) {
        if (fallbackLabel) return fallbackLabel;
        if (!id) return '—';
        const loc = this.locationOptions.find(o => o.value === id);
        return loc ? loc.label : '—';
    }

    _getTimeLabel(value) {
        if (!value) return null;
        const t = this.timeOptions?.find(o => o.value === value);
        return t ? t.label : value;
    }

    /* ───────────────────────────────
       UI EVENT HANDLERS
       ─────────────────────────────── */
    handleHeaderClick(event) {
        if (
            event.target.closest('.delete-btn') ||
            event.target.closest('.toggle-switch')
        ) {
            return;
        }
        this.dispatchEvent(new CustomEvent('cardtoggle', {
            detail: { cardId: this.cardData.id }
        }));
    }

    stopPropagation(event) {
        event.stopPropagation();
    }

    handleRoundTripToggle(event) {
        event.stopPropagation();
        this.dispatchEvent(new CustomEvent('fieldchange', {
            detail: {
                cardId: this.cardData.id,
                updates: {
                    isRoundTrip: event.target.checked,
                    appointmentStartTime: '',
                    approximateEndTime: ''
                }
            }
        }));
    }

    // handleLocationChange(event) {
    //     const { fieldId, value, isHome, label } = event.detail;
    //     const updates = {};

    //     if (fieldId === 'pickupLocation') {
    //         updates.pickupLocationId    = value;
    //         updates.pickupLocationLabel = label;
    //         updates.pickupIsHome        = isHome;
    //     } else if (fieldId === 'destinationLocation') {
    //         updates.destinationLocationId    = value;
    //         updates.destinationLocationLabel = label;
    //         updates.destinationIsHome        = isHome;
    //     }

    //     this.dispatchEvent(new CustomEvent('fieldchange', {
    //         detail: { cardId: this.cardData.id, updates }
    //     }));
    // }
    handleLocationChange(event) {
        const { fieldId, value, isHome, label } = event.detail;
        console.log('🔍 CARD RECEIVED:', { fieldId, label, isHome });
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

        // 🆕 For one-way, clear the time field that no longer applies
        if (!this.cardData?.isRoundTrip) {
            const futurePickupIsHome = fieldId === 'pickupLocation' ? isHome : this.cardData?.pickupIsHome;
            const futureDestinationIsHome = fieldId === 'destinationLocation' ? isHome : this.cardData?.destinationIsHome;

            if (futurePickupIsHome && !futureDestinationIsHome) {
                // Home → Hospital ⇒ keep Start, clear End
                updates.approximateEndTime = '';
            } else if (!futurePickupIsHome && futureDestinationIsHome) {
                // Hospital → Home ⇒ keep End, clear Start
                updates.appointmentStartTime = '';
            }
        }

        this.dispatchEvent(new CustomEvent('fieldchange', {
            detail: { cardId: this.cardData.id, updates }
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

    /* ───────────────────────────────
       Delete Flow
       ─────────────────────────────── */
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