import { LightningElement, api } from 'lwc';

export default class RideBookingPurposes extends LightningElement {
    @api options = [];
    @api selectedValues = [];
    @api disabled = false;
    @api labels = {};

    isOpen = false;

    get triggerClass() {
        return this.disabled ? 'multi-select-trigger disabled' : 'multi-select-trigger';
    }

    get displayText() {
        if (!this.selectedValues || this.selectedValues.length === 0) return '';
        return this.options
            .filter(opt => this.selectedValues.includes(opt.value))
            .map(opt => opt.label)
            .join(', ');
    }

    get dropdownItems() {
        return this.options.map(opt => ({
            ...opt,
            selected: this.selectedValues.includes(opt.value),
            itemClass: this.selectedValues.includes(opt.value) ? 'multi-select-item selected' : 'multi-select-item'
        }));
    }

    toggleDropdown() {
        if (this.disabled) return;
        this.isOpen = !this.isOpen;
    }

    closeDropdown() { this.isOpen = false; }

    handleItemClick(event) {
        event.stopPropagation();
        const value = event.currentTarget.dataset.value;
        let updated;
        if (this.selectedValues.includes(value)) {
            updated = this.selectedValues.filter(v => v !== value);
        } else {
            updated = [...this.selectedValues, value];
        }
        this.dispatchEvent(new CustomEvent('bookingchange', {
            detail: { selectedValues: updated }
        }));
    }
}