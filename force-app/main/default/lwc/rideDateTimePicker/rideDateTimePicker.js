import { LightningElement, api } from 'lwc';

export default class RideDateTimePicker extends LightningElement {
    @api mode = 'oneWay';
    @api labels = {};
    @api dateValue = '';
    @api startTimeValue = '';
    @api endTimeValue = '';
    @api timeOptions = [];
    @api pickupIsHome = false;
    @api destinationIsHome = false;

    get isRoundTrip() {
        return this.mode === 'roundTrip';
    }

    get isOneWay() {
        return this.mode === 'oneWay';
    }

    renderedCallback() {
        const dateEl = this.template.querySelector('input[type="date"]');
        if (dateEl && dateEl.value !== (this.normalizedDateValue || '')) {
            dateEl.value = this.normalizedDateValue || '';
        }

        const startEl = this.template.querySelector('select[data-field="startTime"]');
        if (startEl && startEl.value !== (this.startTimeValue || '')) {
            startEl.value = this.startTimeValue || '';
        }

        const endEl = this.template.querySelector('select[data-field="endTime"]');
        if (endEl && endEl.value !== (this.endTimeValue || '')) {
            endEl.value = this.endTimeValue || '';
        }

        const oneWayEl = this.template.querySelector('select[data-field="' + this.oneWayTimeField + '"]');
        if (oneWayEl && oneWayEl.value !== (this.oneWayTimeValue || '')) {
            oneWayEl.value = this.oneWayTimeValue || '';
        }
    }

    /* ── Direction-aware one-way label ── */
    get oneWayTimeLabel() {
        if (this.destinationIsHome) {
            return this.labels.approximateEnd || 'Approximate End Time';
        }
        return this.labels.appointmentStart || 'Appointment Start Time';
    }

    get oneWayTimeField() {
        return this.destinationIsHome ? 'endTime' : 'startTime';
    }

    get oneWayTimeValue() {
        return this.destinationIsHome
            ? this.endTimeValue
            : this.startTimeValue;
    }

    /* ── Safe binding values ── */
    get normalizedDateValue() {
        if (!this.dateValue) return '';
        if (/^\d{4}-\d{2}-\d{2}$/.test(this.dateValue)) {
            return this.dateValue;
        }
        const d = new Date(this.dateValue);
        if (isNaN(d.getTime())) return '';
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    get safeStartTimeValue() {
        return this.startTimeValue || '';
    }

    get safeEndTimeValue() {
        return this.endTimeValue || '';
    }

    get safeOneWayTimeValue() {
        return this.oneWayTimeValue || '';
    }

    get minSelectableDate() {
        const d = new Date();
        d.setDate(d.getDate() + 3); // 3-day rule
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }
    get filteredEndTimeOptions() {
        if (!this.startTimeValue) return this.timeOptions;

        return this.timeOptions.filter(t => t.value > this.startTimeValue);
    }

    /* ── Change handler ── */
    handleChange(event) {
    const field = event.currentTarget.dataset.field;
    const value = event.target.value;

    // 🚀 If start changes, clear end (only round-trip)
    if (field === 'startTime' && this.mode === 'roundTrip') {
        this.dispatchEvent(new CustomEvent('datetimechange', {
            detail: { field: 'endTime', value: '' }
        }));
    }

    this.dispatchEvent(new CustomEvent('datetimechange', {
        detail: { field, value }
    }));
}
}