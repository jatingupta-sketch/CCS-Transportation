import { LightningElement, api } from 'lwc';

export default class RideTripColumn extends LightningElement {
    @api heading = '';
    @api tripData = {};
    @api showEditIcons = false;
    @api labels = {};
    @api legKey;

    /* ── Field labels ── */
    get timeLabel() {
        return this.heading === this.labels.outgoingTrip
            ? this.labels.appointmentStart
            : this.labels.approximateEnd;
    }

    get timeValue() {
        return this.heading === this.labels.outgoingTrip
            ? this.tripData?.appointmentStart || '\u2014'
            : this.tripData?.approximateEnd || '\u2014';
    }

    get noDriver() {
        return !this.tripData?.volunteerDriver;
    }

    /* ── Driver visibility (per leg status) ── */
    get showDriverInfo() {
        const status = this.tripData?.rideRequestStatus;
        if (!status) return false;
        return status !== 'Pending';
    }

    /* ── Status badge ── */
    get statusBadgeLabel() {
        return this.tripData?.rideRequestStatus || '';
    }

    get hasStatusBadge() {
        return !!this.tripData?.rideRequestStatus;
    }

    get statusBadgeClass() {
        const status = (this.tripData?.rideRequestStatus || '').toLowerCase();
        return `status-badge status-${status}`;
    }

    /* ── Cancel Button Visibility (status + 3-day rule) ── */
    get showCancelButton() {
        const status = this.tripData?.rideRequestStatus;

        if (!status) return false;
        if (status === 'Cancelled') return false;
        if (status === 'Completed') return false;

        const dateStr = this.tripData?.appointmentStartDate;
        if (!dateStr) return true;

        const rideDate = new Date(dateStr);
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

        return rideDate > threeDaysFromNow;
    }

    /* ── Events ── */
    handleCancelClick(event) {
        event.stopPropagation();
        this.dispatchEvent(new CustomEvent('cancelleg', {
            detail: { legKey: this.legKey }
        }));
    }

    handleEditField(event) {
        this.dispatchEvent(new CustomEvent('editfield', {
            detail: { ...event.detail, trip: this.heading },
            bubbles: true,
            composed: true
        }));
    }
}