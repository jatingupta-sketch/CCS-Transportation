import { LightningElement, wire } from 'lwc';
import { CurrentPageReference } from 'lightning/navigation';

export default class UpcomingRidesPage extends LightningElement {
    currentView = 'list';
    selectedRecordId = null;

    @wire(CurrentPageReference)
    handlePageRef(pageRef) {
        if (pageRef && pageRef.state && pageRef.state.recordId) {
            this.selectedRecordId = pageRef.state.recordId;
            this.currentView = 'detail';
        }
    }

    get isListView() { return this.currentView === 'list'; }
    get isDetailView() { return this.currentView === 'detail'; }

    handleRideSelect(event) {
        this.selectedRecordId = event.detail.rideId;
        this.currentView = 'detail';
    }

    handleRideAction(event) {
        const { rideId, action } = event.detail;
        if (action === 'edit') {
            this.selectedRecordId = rideId;
            this.currentView = 'detail';
        }
    }

    handleBackToList() {
        this.currentView = 'list';
        this.selectedRecordId = null;
    }

    handleStatusNavigate(event) {
        console.log('[UpcomingRidesPage] Status navigate:', event.detail);
    }
}