import { LightningElement, api } from 'lwc';

export default class RideDetailHeader extends LightningElement {
    @api workOrderNumber = '';
    @api workOrderDate = '';
    @api status = '';
    @api showEditButton = false;
    @api showCancelButton = false;
    @api showDuplicateButton = false;
    @api showContactMessage = false;
    @api labels = {};

    handleEdit() { this.dispatchEvent(new CustomEvent('editride')); }
    handleCancel() { this.dispatchEvent(new CustomEvent('cancelride')); }
    handleDuplicateRide() { this.dispatchEvent(new CustomEvent('duplicateride')); }
}