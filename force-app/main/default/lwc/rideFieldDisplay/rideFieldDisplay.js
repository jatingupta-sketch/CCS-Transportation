import { LightningElement, api } from 'lwc';

export default class RideFieldDisplay extends LightningElement {
    @api label = '';
    @api value = '';
    @api showEditIcon = false;
    @api fieldName = '';

    get displayValue() {
        return this.value || '\u2014';
    }

    handleEdit() {
        this.dispatchEvent(new CustomEvent('editfield', {
            detail: { fieldName: this.fieldName },
            bubbles: true, composed: true
        }));
    }
}