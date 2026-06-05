import { LightningElement, api } from 'lwc';

export default class SystemAlert extends LightningElement {
    @api message = '';
    @api labels = {};

    isVisible = true;

    handleDismiss() {
        this.isVisible = false;
        this.dispatchEvent(new CustomEvent('dismiss'));
    }
}