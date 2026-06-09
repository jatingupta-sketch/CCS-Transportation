import { LightningElement, api } from 'lwc';

export default class RideConfirmationModal extends LightningElement {

    /* ── Public API ── */
    @api isOpen = false;
    @api isSaving = false;
    @api cards = [];
    @api labels = {};
    @api locationOptions = [];
    @api timeOptions = [];
    @api personalItemOptions = [];
    @api bookingPurposeOptions = [];

    /* ── UI Getters ── */
    get notSaving() {
        return !this.isSaving;
    }

    /* ─────────────────────────────────────────────
       RIDES FOR REVIEW (direction-aware)
       ───────────────────────────────────────────── */
    // get ridesForReview() {
    //     return (this.cards || []).map((card, idx) => {
    //         const isRoundTrip       = card.isRoundTrip === true;
    //         const pickupIsHome      = card.pickupIsHome === true;
    //         const destinationIsHome = card.destinationIsHome === true;

    //         const isOneWay        = !isRoundTrip;
    //         const showOneWayStart = isOneWay && pickupIsHome && !destinationIsHome;   // Home → Hospital
    //         const showOneWayEnd   = isOneWay && !pickupIsHome && destinationIsHome;   // Hospital → Home

    //         // Fallback for ambiguous one-way (neither/both home)
    //         const showOneWayFallback = isOneWay && !showOneWayStart && !showOneWayEnd;

    //         return {
    //             id: card.id,
    //             titleLabel: `${this.labels?.ridePrefix || 'Request'} ${idx + 1}`,
    //             badgeText: isRoundTrip
    //                 ? (this.labels?.roundTripBadge || 'Round Trip')
    //                 : (this.labels?.oneWayBadge || 'One Way'),
    //             badgeClass: isRoundTrip ? 'badge round-trip' : 'badge one-way',

    //             pickupLabel:      this._locationLabel(card.pickupLocationId, card.pickupLocationLabel),
    //             destinationLabel: this._locationLabel(card.destinationLocationId, card.destinationLocationLabel),
    //             dateLabel:        this._formatDate(card.rideDate),

    //             // Round-trip flags
    //             isRoundTrip:    isRoundTrip,
    //             startTimeLabel: this._getTimeLabel(card.appointmentStartTime),
    //             endTimeLabel:   this._getTimeLabel(card.approximateEndTime),

    //             // Direction-aware one-way flags
    //             isOneWay:           isOneWay,
    //             showOneWayStart:    showOneWayStart,
    //             showOneWayEnd:      showOneWayEnd,
    //             showOneWayFallback: showOneWayFallback,
    //             oneWayStartLabel:   this._getTimeLabel(card.appointmentStartTime),
    //             oneWayEndLabel:     this._getTimeLabel(card.approximateEndTime),
    //             oneWayFallbackLabel: this._getTimeLabel(
    //                 card.appointmentStartTime || card.approximateEndTime
    //             ),

    //             // Other fields
    //             personalItemsLabel:   this._getPersonalItemsLabel(card.personalItems),
    //             bookingPurposesLabel: this._getBookingPurposesLabel(card.bookingPurposes)
    //         };
    //     });
    // }

    get ridesForReview() {
    return (this.cards || []).map((card, idx) => {
        const isRoundTrip       = card.isRoundTrip === true;
        const pickupIsHome      = card.pickupIsHome === true;
        const destinationIsHome = card.destinationIsHome === true;

        const isOneWay        = !isRoundTrip;
        const showOneWayStart = isOneWay && pickupIsHome && !destinationIsHome;
        const showOneWayEnd   = isOneWay && !pickupIsHome && destinationIsHome;
        const showOneWayFallback = isOneWay && !showOneWayStart && !showOneWayEnd;

        const pickupLabel      = this._locationLabel(card.pickupLocationId, card.pickupLocationLabel);
        const destinationLabel = this._locationLabel(card.destinationLocationId, card.destinationLocationLabel);
        const dateLabel        = this._formatDate(card.rideDate);
        const startTimeLabel   = this._getTimeLabel(card.appointmentStartTime);
        const endTimeLabel     = this._getTimeLabel(card.approximateEndTime);
        const personalItems    = this._getPersonalItemsLabel(card.personalItems);
        const bookingPurposes  = this._getBookingPurposesLabel(card.bookingPurposes);

        return {
            id: card.id,
            titleLabel: `${this.labels?.ridePrefix || 'Request'} ${idx + 1}`,
            badgeText: isRoundTrip
                ? (this.labels?.roundTripBadge || 'Round Trip')
                : (this.labels?.oneWayBadge || 'One Way'),
            badgeClass: isRoundTrip ? 'badge round-trip' : 'badge one-way',

            isRoundTrip: isRoundTrip,
            isOneWay: isOneWay,

            // ──────────────────────────────────
            // ONE-WAY FIELDS (existing)
            // ──────────────────────────────────
            pickupLabel:           pickupLabel,
            destinationLabel:      destinationLabel,
            dateLabel:             dateLabel,
            personalItemsLabel:    personalItems,
            bookingPurposesLabel:  bookingPurposes,

            showOneWayStart:       showOneWayStart,
            showOneWayEnd:         showOneWayEnd,
            showOneWayFallback:    showOneWayFallback,
            oneWayStartLabel:      startTimeLabel,
            oneWayEndLabel:        endTimeLabel,
            oneWayFallbackLabel:   startTimeLabel || endTimeLabel,

            // ──────────────────────────────────
            // 🆕 ROUND TRIP — Outbound (LEFT)
            // ──────────────────────────────────
            outbound: {
                title:                this.labels?.outboundTrip || 'Outbound Trip',
                pickupLabel:          pickupLabel,          // Home
                destinationLabel:     destinationLabel,     // Hospital
                dateLabel:            dateLabel,
                timeFieldLabel:       this.labels?.appointmentStart || 'Appointment Start Time',
                timeValue:            startTimeLabel,
                personalItemsLabel:   personalItems,
                bookingPurposesLabel: bookingPurposes
            },

            // ──────────────────────────────────
            // 🆕 ROUND TRIP — Return (RIGHT)
            // ──────────────────────────────────
            returnTrip: {
                title:                this.labels?.returnTrip || 'Return Trip',
                pickupLabel:          destinationLabel,     // Hospital (swapped)
                destinationLabel:     pickupLabel,          // Home (swapped)
                dateLabel:            dateLabel,
                timeFieldLabel:       this.labels?.approximateEnd || 'Approximate End Time',
                timeValue:            endTimeLabel,
                personalItemsLabel:   personalItems,
                bookingPurposesLabel: bookingPurposes
            }
        };
    });
}

    /* ─────────────────────────────────────────────
       EVENT HANDLERS
       ───────────────────────────────────────────── */
    handleClose() {
        if (this.isSaving) return;
        this.dispatchEvent(new CustomEvent('close'));
    }

    handleConfirm() {
        if (this.isSaving) return;
        this.dispatchEvent(new CustomEvent('confirm'));
    }

    /* ─────────────────────────────────────────────
       HELPER METHODS
       ───────────────────────────────────────────── */
    _locationLabel(id, fallback) {
        if (fallback) return fallback;
        if (!id) return '—';
        const loc = (this.locationOptions || []).find(o => o.value === id);
        return loc ? loc.label : '—';
    }

    _getTimeLabel(value) {
        if (!value) return '—';
        const opt = (this.timeOptions || []).find(o => o.value === value);
        return opt ? opt.label : value;
    }

    _getPersonalItemsLabel(selectedValues) {
        if (!selectedValues || !selectedValues.length) return '—';
        const labels = selectedValues.map(v => {
            const opt = (this.personalItemOptions || []).find(o => o.value === v);
            return opt ? opt.label : v;
        });
        return labels.join(', ');
    }

    _getBookingPurposesLabel(selectedValues) {
        if (!selectedValues || !selectedValues.length) return '—';
        const labels = selectedValues.map(v => {
            const opt = (this.bookingPurposeOptions || []).find(o => o.value === v);
            return opt ? opt.label : v;
        });
        return labels.join(', ');
    }

    _formatDate(dateStr) {
        if (!dateStr) return '—';
        try {
            const d = new Date(dateStr + 'T00:00:00');
            if (isNaN(d.getTime())) return dateStr;
            return d.toLocaleDateString(undefined, {
                weekday: 'long',
                year:    'numeric',
                month:   'long',
                day:     'numeric'
            });
        } catch (e) {
            return dateStr;
        }
    }
}