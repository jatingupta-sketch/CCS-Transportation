import { LightningElement, api } from 'lwc';

export default class RideLocationSelector extends LightningElement {
    @api fieldLabel = '';
    @api value = '';
    @api options = [];
    @api fieldId = '';

    renderedCallback() {
    const sel = this.template.querySelector('select');
    if (sel && this.value !== undefined && sel.value !== this.value) {
        sel.value = this.value;
    }
}

    handleChange(event) {
        const selected = this.options.find(o => o.value === event.target.value);
        this.dispatchEvent(new CustomEvent('locationchange', {
            detail: {
                fieldId: this.fieldId,
                value: event.target.value,
                isHome: selected ? selected.isHome : false,
                label: selected ? selected.label : ''
            }
        }));
    }
}