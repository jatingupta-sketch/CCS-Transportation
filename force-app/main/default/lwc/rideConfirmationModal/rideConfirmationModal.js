import { LightningElement, api } from 'lwc';

export default class RideConfirmationModal extends LightningElement {
    @api isOpen = false;
    @api isSaving = false;
    @api cards = [];
    @api labels = {};
    @api locationOptions = [];
    @api timeOptions = [];
    @api personalItemOptions = [];
    @api bookingPurposeOptions = [];

    get notSaving() {
        return !this.isSaving;
    }

    get ridesForReview() {
        if (!Array.isArray(this.cards)) return [];

        return this.cards.map((c, idx) => {
            const isRoundTrip = !!c.isRoundTrip;
            const isOneWay = !isRoundTrip;

            return {
                id: c.id || `ride_${idx}`,
                titleLabel: `${this.labels?.ridePrefix || 'Ride'} ${idx + 1}`,
                badgeText: isRoundTrip
                    ? (this.labels?.roundTripBadge || 'Round Trip')
                    : (this.labels?.oneWayBadge || 'One Way'),
                badgeClass: isRoundTrip ? 'badge badge-round' : 'badge badge-oneway',
                isRoundTrip,
                isOneWay,

                pickupLabel: this._locationLabel(c.pickupLocationId, c.pickupLocationLabel),
                destinationLabel: this._locationLabel(c.destinationLocationId, c.destinationLocationLabel),
                dateLabel: c.rideDate || '—',

                startTimeLabel: this._timeLabel(c.appointmentStartTime),
                endTimeLabel: this._timeLabel(c.approximateEndTime),
                oneWayTimeLabel: this._timeLabel(c.appointmentStartTime || c.approximateEndTime),

                personalItemsLabel: this._joinValues(c.personalItems, this.personalItemOptions),
                bookingPurposesLabel: this._joinValues(c.bookingPurposes, this.bookingPurposeOptions)
            };
        });
    }

    _locationLabel(id, fallback) {
        if (fallback) return fallback;
        if (!id) return '—';
        const loc = this.locationOptions?.find(o => o.value === id);
        return loc ? loc.label : '—';
    }

    _timeLabel(value) {
        if (!value) return '—';
        const t = this.timeOptions?.find(o => o.value === value);
        return t ? t.label : value;
    }

    _joinValues(arr, options) {
        if (!arr || !arr.length) return '—';
        const labels = arr.map(val => {
            const found = options?.find(o => o.value === val);
            return found ? found.label : val;
        });
        return labels.join(', ');
    }

    handleClose() {
        this.dispatchEvent(new CustomEvent('close'));
    }

    handleConfirm() {
        this.dispatchEvent(new CustomEvent('confirm'));
    }
}