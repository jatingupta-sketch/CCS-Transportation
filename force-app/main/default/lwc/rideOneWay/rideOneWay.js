import { LightningElement, api } from 'lwc';

export default class RideOneWay extends LightningElement {
    @api labels = {};
    @api locationOptions = [];
    @api timeOptions = [];
    @api personalItemOptions = [];
    @api bookingPurposeOptions = [];

    pickup = '';
    destination = '';
    dateValue = '';
    endTimeValue = '';
    personalItem = '';
    selectedBookingPurposes = [];

    handleLocationChange(event) {
        const { fieldId, value } = event.detail;
        if (fieldId === 'pickup') this.pickup = value;
        else if (fieldId === 'destination') this.destination = value;
    }

    handleDateTimeChange(event) {
        const { field, value } = event.detail;
        if (field === 'date') this.dateValue = value;
        else if (field === 'endTime') this.endTimeValue = value;
    }

    handleOptionChange(event) {
        const { field, value } = event.detail;
        if (field === 'personalItem') this.personalItem = value;
        else if (field === 'bookingPurposes') this.selectedBookingPurposes = value;
    }

    handleConfirm() {
        this.dispatchEvent(new CustomEvent('confirm', {
            detail: {
                type: 'oneWay', pickup: this.pickup, destination: this.destination,
                date: this.dateValue, approximateEnd: this.endTimeValue,
                personalItem: this.personalItem, bookingPurposes: this.selectedBookingPurposes
            }
        }));
    }

    handleCancel() { this.dispatchEvent(new CustomEvent('cancel')); }
}