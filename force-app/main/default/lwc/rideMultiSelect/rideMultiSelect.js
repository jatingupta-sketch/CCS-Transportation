import { LightningElement, api } from 'lwc';

export default class RideMultiSelect extends LightningElement {
    @api options = [];
    @api selectedValues = [];
    @api topN = null;
    @api sortOrder = 'asc';
    @api searchable = false;
    @api labels = {};
    @api placeholder = '';
    @api fieldName = '';

    isOpen = false;
    searchTerm = '';

    get hasSelections() {
        return this.selectedValues && this.selectedValues.length > 0;
    }

    get noSelections() {
        return !this.hasSelections;
    }

    get pillsData() {
        if (!this.hasSelections) return [];
        return this.options
            .filter(o => this.selectedValues.includes(o.value))
            .map(o => ({ value: o.value, label: o.label }));
    }

    get selectionSummary() {
        const count = this.selectedValues?.length || 0;
        return count === 1 ? '1 selected' : `${count} selected`;
    }

    get placeholderText() {
        return this.placeholder || this.labels?.selectPlaceholder || 'Select...';
    }

    get searchPlaceholder() {
        return this.labels?.searchPlaceholder || 'Search...';
    }

    get triggerClass() {
        return this.isOpen ? 'multi-select-trigger open' : 'multi-select-trigger';
    }

    get clearAllClass() {
        return this.hasSelections ? 'clear-all-btn' : 'clear-all-btn disabled';
    }

    /**
     * Display options logic:
     * 1. Filter out already-selected items (Option A: hide selected)
     * 2. Apply search filter (case-insensitive)
     * 3. Sort alphabetically
     * 4. If topN is set AND no active search → limit to topN
     */
    get displayOptions() {
        if (!this.options) return [];

        // Step 1: Hide selected
        let filtered = this.options.filter(o => !this.selectedValues.includes(o.value));

        // Step 2: Apply search
        const hasSearch = this.searchTerm && this.searchTerm.trim().length > 0;
        if (hasSearch) {
            const term = this.searchTerm.toLowerCase();
            filtered = filtered.filter(o => o.label.toLowerCase().includes(term));
        }

        // Step 3: Sort
        if (this.sortOrder === 'asc') {
            filtered = [...filtered].sort((a, b) => a.label.localeCompare(b.label));
        } else if (this.sortOrder === 'desc') {
            filtered = [...filtered].sort((a, b) => b.label.localeCompare(a.label));
        }

        // Step 4: Top N (only when no search active)
        if (this.topN && !hasSearch) {
            filtered = filtered.slice(0, this.topN);
        }

        return filtered;
    }

    get hasDisplayOptions() {
        return this.displayOptions.length > 0;
    }

    get showEmptyState() {
        return this.displayOptions.length === 0;
    }

    toggleDropdown(event) {
        if (event) event.stopPropagation();
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            this.searchTerm = '';
        }
    }

    closeDropdown() {
        this.isOpen = false;
        this.searchTerm = '';
    }

    stopPropagation(event) {
        event.stopPropagation();
    }

    handleSearch(event) {
        this.searchTerm = event.target.value;
    }

    handleItemClick(event) {
        event.stopPropagation();
        const value = event.currentTarget.dataset.value;
        const newSelection = [...(this.selectedValues || []), value];
        this._dispatchChange(newSelection);
    }

    handlePillRemove(event) {
        event.stopPropagation();
        const value = event.currentTarget.dataset.value;
        const newSelection = (this.selectedValues || []).filter(v => v !== value);
        this._dispatchChange(newSelection);
    }

    handleClearAll(event) {
        event.stopPropagation();
        if (!this.hasSelections) return;
        this._dispatchChange([]);
    }

    _dispatchChange(newSelection) {
        this.dispatchEvent(new CustomEvent('change', {
            detail: {
                fieldName: this.fieldName,
                selectedValues: newSelection
            }
        }));
    }
}