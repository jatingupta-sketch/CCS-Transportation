import { LightningElement, api } from 'lwc';

export default class MyNextRide extends LightningElement {
    @api rideData = {};
    @api labels = {};

    // get showEditButton() {
    //     const s = this.rideData?.rideRequestStatus;
    //     return s === 'Pending' || s === 'Confirmed';
    // }

    // get showCancelButton() {
    //     const s = this.rideData?.rideRequestStatus;
    //     return s !== 'Completed';
    // }

    // get showEditButton() {
    //     return this._isMoreThan3DaysAway();
    // }

    // get showCancelButton() {
    //     return this._isMoreThan3DaysAway();
    // }

    get showEditButton() {
        const status = this.rideData?.rideRequestStatus;
        return ['Pending', 'Confirmed'].includes(status) && this._isMoreThan3DaysAway();
    }

    get showCancelButton() {
        const status = this.rideData?.rideRequestStatus;
        return ['Pending', 'Confirmed'].includes(status) && this._isMoreThan3DaysAway();
    }

    _isMoreThan3DaysAway() {
        if (!this.rideData?.appointmentStartDate) return false;

        const rideDate = new Date(this.rideData.appointmentStartDate);
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

        return rideDate > threeDaysFromNow;
    }

    get noDriver() {
        return !this.rideData?.volunteerDriver;
    }

    handleEdit(event) {
        event.stopPropagation();
        this.dispatchEvent(new CustomEvent('editride', {
            detail: { rideId: this.rideData.id }
        }));
    }

    handleCancel(event) {
        event.stopPropagation();
        this.dispatchEvent(new CustomEvent('cancelride', {
            detail: { rideId: this.rideData.id }
        }));
    }

    handleCardClick() {
        this.dispatchEvent(new CustomEvent('rideselect', {
            detail: { rideId: this.rideData.id }
        }));
    }
}