import { LightningElement, api } from 'lwc';

export default class RideTabNavigator extends LightningElement {
    @api activeTab = 'oneWay';
    @api labels = {};

    get oneWayClass() { return this.activeTab === 'oneWay' ? 'tab-button active' : 'tab-button'; }
    get roundTripClass() { return this.activeTab === 'roundTrip' ? 'tab-button active' : 'tab-button'; }
    get requestMultipleClass() { return this.activeTab === 'requestMultiple' ? 'tab-button active' : 'tab-button'; }

    handleTabClick(event) {
        this.dispatchEvent(new CustomEvent('tabchange', {
            detail: { tab: event.currentTarget.dataset.tab }
        }));
    }
}