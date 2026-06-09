import { LightningElement, api } from 'lwc';

export default class RideLocationLookup extends LightningElement {

    /* ── Public API ── */
    @api fieldLabel = 'Location';
    @api fieldId = '';
    @api placeholder = 'Search...';
    @api options = [];
    @api value = '';
    @api isLoading = false;
    @api loadingLabel = 'Loading locations...';
    @api noMatchesLabel = 'No matches found';
    @api excludedValue = '';
    @api required = false;

    /* ── State ── */
    searchText = '';
    showDropdown = false;

    /* ── UI Getters ── */
    get selectedLabel() {
        if (!this.options || !this.value) return '';
        const selected = this.options.find(o => o.value === this.value);
        return selected ? selected.label : '';
    }

    get inputClass() {
        return this.showDropdown ? 'lookup-input open' : 'lookup-input';
    }

    // get filteredOptions() {
    //     if (!this.options) return [];
    //     const term = (this.searchText || '').toLowerCase().trim();
    //     if (!term) return this.options;
    //     return this.options.filter(o =>
    //         (o.label || '').toLowerCase().includes(term)
    //     );
    // }

    get filteredOptions() {
        if (!this.options) return [];

        // Step 1: Remove the excluded option (selected in OTHER lookup)
        let list = this.options;
        if (this.excludedValue) {
            list = list.filter(o => o.value !== this.excludedValue);
        }

        // Step 2: Apply search filter
        const term = (this.searchText || '').toLowerCase().trim();
        if (!term) return list;

        return list.filter(o =>
            (o.label || '').toLowerCase().includes(term)
        );
    }


    get noMatches() {
        return this.filteredOptions.length === 0;
    }

    /* ── Handlers ── */
    openDropdown() {
        if (this.isLoading) return;
        this.showDropdown = true;
    }

    handleInput(event) {
        this.searchText = event.target.value;
        this.showDropdown = true;
    }

    handleSelect(event) {
        const value = event.currentTarget.dataset.value;
        const label = event.currentTarget.dataset.label;
        const isHome = event.currentTarget.dataset.ishome === 'true';

        console.log('🔍 LOOKUP EMIT:', { fieldId: this.fieldId, label, isHome, rawIsHome: event.currentTarget.dataset.ishome });

        this.searchText = '';
        this.showDropdown = false;

        this.dispatchEvent(new CustomEvent('locationchange', {
            detail: { fieldId: this.fieldId, value, label, isHome }
        }));
    }

    handleClear(event) {
        event.stopPropagation();
        event.preventDefault();
        this.searchText = '';
        this.showDropdown = false;

        this.dispatchEvent(new CustomEvent('locationchange', {
            detail: { fieldId: this.fieldId, value: '', label: '', isHome: false }
        }));
    }

    /* ── Outside-click handling ── */
    connectedCallback() {
        this._outsideClickHandler = this._handleOutsideClick.bind(this);
        document.addEventListener('click', this._outsideClickHandler, true);
    }

    disconnectedCallback() {
        document.removeEventListener('click', this._outsideClickHandler, true);
    }

    _handleOutsideClick(event) {
        // Close dropdown when user clicks anywhere outside this component
        if (!this.template.host.contains(event.target)) {
            this.showDropdown = false;       // 🔧 was incorrectly `this.isOpen`
        }
    }
}