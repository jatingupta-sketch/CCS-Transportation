import { LightningElement, api } from 'lwc';

export default class RideDateTimePicker extends LightningElement {

    /* ── Public API ── */
    @api mode = 'oneWayStart';   // 'roundTrip' | 'oneWayStart' | 'oneWayEnd'
    @api labels = {};
    @api dateValue = '';
    @api startTimeValue = '';
    @api endTimeValue = '';
    @api timeOptions = [];
    @api pickupIsHome = false;
    @api destinationIsHome = false;

    /* ── Mode getters ── */
    get isRoundTrip() { return this.mode === 'roundTrip'; }
    get isOneWayStart() { return this.mode === 'oneWayStart'; }
    get isOneWayEnd() { return this.mode === 'oneWayEnd'; }

    get isDateRequired() {
        // Date is always required
        return true;
    }

    get isStartTimeRequired() {
        // Required in round-trip
        if (this.isRoundTrip) return true;

        // One-way: Required when Pickup is Home
        return this.pickupIsHome === true;
    }

    get isEndTimeRequired() {
        // Required in round-trip
        if (this.isRoundTrip) return true;

        // One-way: Required when Destination is Home
        return this.destinationIsHome === true;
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

    get safeStartTimeValue() { return this.startTimeValue || ''; }
    get safeEndTimeValue() { return this.endTimeValue || ''; }

    /* ── Min selectable date (today + 3 days, 3-day rule) ── */
    get minSelectableDate() {
        const d = new Date();
        d.setDate(d.getDate() + 3);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    /* ── Filter end-time options to be AFTER start time (round-trip only) ── */
    get filteredEndTimeOptions() {
        if (!this.startTimeValue) return this.timeOptions;
        return this.timeOptions.filter(t => t.value > this.startTimeValue);
    }

    /* ── Date change handler ── */
    handleDateChange(event) {
        this._emit('date', event.target.value);
    }

    /* ── Unified change handler (for time selects) ── */
    handleChange(event) {
        const field = event.currentTarget.dataset.field;
        const value = event.target.value;

        // If start changes in round-trip, clear stale end time
        if (field === 'startTime' && this.mode === 'roundTrip') {
            this._emit('endTime', '');
        }

        this._emit(field, value);
    }

    _emit(field, value) {
        this.dispatchEvent(new CustomEvent('datetimechange', {
            detail: { field, value }
        }));
    }

    /* ── Force native <select> to reflect current props on re-render ── */
    renderedCallback() {
        const dateEl = this.template.querySelector('input[data-field="date"]');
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
    }
}