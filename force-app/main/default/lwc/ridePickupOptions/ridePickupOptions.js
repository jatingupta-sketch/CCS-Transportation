import { LightningElement, api } from 'lwc';

export default class RidePickupOptions extends LightningElement {
    @api sectionLabel = '';
    @api labels = {};
    @api personalItemOptions = [];
    @api bookingPurposeOptions = [];
    @api personalItemValue = '';
    @api selectedBookingPurposes = [];
    @api showSameAsOutbound = false;
    @api sameAsOutbound = false;
    @api disabled = false;

    get toggleClass() {
        return this.sameAsOutbound ? 'toggle-track active' : 'toggle-track';
    }

    handleToggle() {
        this.dispatchEvent(new CustomEvent('sameoutboundchange', {
            detail: { checked: !this.sameAsOutbound }
        }));
    }

    handlePersonalItemChange(event) {
        this.dispatchEvent(new CustomEvent('optionchange', {
            detail: { field: 'personalItem', value: event.target.value }
        }));
    }

    handleBookingChange(event) {
        this.dispatchEvent(new CustomEvent('optionchange', {
            detail: { field: 'bookingPurposes', value: event.detail.selectedValues }
        }));
    }
}