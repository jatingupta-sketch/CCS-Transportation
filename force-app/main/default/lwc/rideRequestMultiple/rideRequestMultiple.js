import { LightningElement, api } from 'lwc';

export default class RideRequestMultiple extends LightningElement {
    @api labels = {};
    @api locationOptions = [];
    @api timeOptions = [];

    requests = [];
    _nextId = 1;

    connectedCallback() {
        this.requests = [this._createRow(), this._createRow()];
    }

    _createRow() {
        const id = String(this._nextId++);
        return { id, isRoundTrip: false, pickup: '', destination: '', date: '', startTime: '', endTime: '', toggleClass: 'toggle-track' };
    }

    handleToggle(event) {
        const rowId = event.currentTarget.dataset.rowId;
        this.requests = this.requests.map(req => {
            if (req.id === rowId) {
                const toggled = !req.isRoundTrip;
                return { ...req, isRoundTrip: toggled, toggleClass: toggled ? 'toggle-track active' : 'toggle-track' };
            }
            return { ...req };
        });
    }

    handleFieldChange(event) {
        const rowId = event.currentTarget.dataset.rowId;
        const field = event.currentTarget.dataset.field;
        const value = event.target.value;
        this.requests = this.requests.map(req => {
            if (req.id === rowId) return { ...req, [field]: value };
            return { ...req };
        });
    }

    addRequest() { this.requests = [...this.requests, this._createRow()]; }

    handleConfirmAll() {
        this.dispatchEvent(new CustomEvent('confirmall', { detail: { requests: this.requests } }));
    }

    handleCancel() { this.dispatchEvent(new CustomEvent('cancel')); }
}