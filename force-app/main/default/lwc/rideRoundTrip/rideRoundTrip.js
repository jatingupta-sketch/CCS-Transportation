import { LightningElement, api } from 'lwc';

export default class RideRoundTrip extends LightningElement {
    @api labels = {};
    @api locationOptions = [];
    @api timeOptions = [];
    @api personalItemOptions = [];
    @api bookingPurposeOptions = [];

    pickup = '';
    destination = '';
    dateValue = '';
    startTimeValue = '';
    endTimeValue = '';
    pickupPersonalItem = '';
    returnPersonalItem = '';
    pickupBooking = [];
    returnBooking = [];
    sameAsOutbound = false;

    handleLocationChange(event) {
        const { fieldId, value } = event.detail;
        if (fieldId === 'pickup') this.pickup = value;
        else if (fieldId === 'destination') this.destination = value;
    }

    handleDateTimeChange(event) {
        const { field, value } = event.detail;
        if (field === 'date') this.dateValue = value;
        else if (field === 'startTime') this.startTimeValue = value;
        else if (field === 'endTime') this.endTimeValue = value;
    }

    handlePickupOptionChange(event) {
        const { field, value } = event.detail;
        if (field === 'personalItem') {
            this.pickupPersonalItem = value;
            if (this.sameAsOutbound) this.returnPersonalItem = value;
        } else if (field === 'bookingPurposes') {
            this.pickupBooking = value;
            if (this.sameAsOutbound) this.returnBooking = [...value];
        }
    }

    handleReturnOptionChange(event) {
        if (this.sameAsOutbound) return;
        const { field, value } = event.detail;
        if (field === 'personalItem') this.returnPersonalItem = value;
        else if (field === 'bookingPurposes') this.returnBooking = value;
    }

    handleSameOutboundChange(event) {
        this.sameAsOutbound = event.detail.checked;
        if (this.sameAsOutbound) {
            this.returnPersonalItem = this.pickupPersonalItem;
            this.returnBooking = [...this.pickupBooking];
        }
    }

    handleConfirm() {
        this.dispatchEvent(new CustomEvent('confirm', {
            detail: {
                type: 'roundTrip', pickup: this.pickup, destination: this.destination,
                date: this.dateValue, appointmentStart: this.startTimeValue, approximateEnd: this.endTimeValue,
                pickupOptions: { personalItem: this.pickupPersonalItem, bookingPurposes: this.pickupBooking },
                returnOptions: { personalItem: this.returnPersonalItem, bookingPurposes: this.returnBooking },
                sameAsOutbound: this.sameAsOutbound
            }
        }));
    }

    handleCancel() { this.dispatchEvent(new CustomEvent('cancel')); }
}