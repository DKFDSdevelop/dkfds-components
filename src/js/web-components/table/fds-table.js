import { tableMutationObserverConfig } from '../custom-element-utils';

class FDSTable extends HTMLElement {

    // #region - ATTRIBUTES (can invoke attributeChangedCallback()) -----------------------------------------

    static observedAttributes = ['responsive', 'observe-mutations', 'selectable', 'horizontal-scroll'];

    // #endregion

    // #region - GETTERS AND SETTERS ------------------------------------------------------------------------

    get responsive() {
        if (!this.hasAttribute('responsive')) return null;

        const value = this.getAttribute('responsive');
        return (value === 'sm' || value === 'md' || value === 'lg') ? value : '';
    }
    set responsive(value) { value == null ? this.removeAttribute('responsive') : this.setAttribute('responsive', value); }

    get observeMutations() { return this.hasAttribute('observe-mutations') && this.getAttribute('observe-mutations') !== 'false'; }
    set observeMutations(value) { value == null ? this.removeAttribute('observe-mutations') : this.setAttribute('observe-mutations', value); }

    get selectable() { return this.hasAttribute('selectable') && this.getAttribute('selectable') !== 'false'; }
    set selectable(value) { value == null ? this.removeAttribute('selectable') : this.setAttribute('selectable', value); }

    get horizontalScroll() { return this.hasAttribute('horizontal-scroll') && this.getAttribute('horizontal-scroll') !== 'false'; }
    set horizontalScroll(value) { value == null ? this.removeAttribute('horizontal-scroll') : this.setAttribute('horizontal-scroll', value); }

    // #endregion

    // #region - PRIVATE INSTANCE FIELDS --------------------------------------------------------------------

    #initialized = false;
    #mutationObserver = null;
    #lastDispatchedCheckedNumber = null;
    #lastDispatchedTotalCheckboxes = null;

    // #endregion

    // #region - PRIVATE EVENT HANDLERS ---------------------------------------------------------------------

    #handleMutations = () => {
        this.#setupHTML();

        if (this.selectable) {
            this.#updateSelectAllCheckboxState();
            this.#dispatchSelectionChanged();
        }
    };

    #handleSelectableChange = (event) => {
        // Change event was dispatched from the Select All checkbox
        if (event.target.matches('input[type="checkbox"][data-select-all]')) {
            this.#updateSelectRowCheckboxes(event.target.checked);
        }
        // Change event was dispatched from a Select Row checkbox
        else if (event.target.matches('input[type="checkbox"][data-select-row]')) {
            this.#updateSelectAllCheckboxState();
        }
        // Change event was dispatched from something else in the fds-table and can be ignored
        else {
            return;
        }

        this.#dispatchSelectionChanged();
    };

    // #endregion

    // #region - PRIVATE METHODS ----------------------------------------------------------------------------

    // Only looks for a direct child <table>.
    #getTable() {
        return this.querySelector(':scope > table');
    }

    #getSelectAllCheckbox() {
        const selectAllCheckboxes = this.#getTable()?.querySelectorAll(':scope > thead input[type="checkbox"][data-select-all]') ?? [];

        if (selectAllCheckboxes.length > 1) {
            console.warn(`<fds-table> found ${selectAllCheckboxes.length} 'Select All' checkboxes in <thead>. Only one is supported.`);
        }

        return selectAllCheckboxes[0] ?? null;
    }

    #getRowCheckboxes() {
        const rows = this.#getTable()?.querySelectorAll(':scope > tbody > tr') ?? [];
        const rowCheckboxes = [];

        rows.forEach((row, index) => {
            const checkboxes = row.querySelectorAll(':scope input[type="checkbox"][data-select-row]');

            if (checkboxes.length > 1) {
                console.warn(`<fds-table> found ${checkboxes.length} 'Select Row' checkboxes in row ${index + 1}. Only one is supported in each row.`);
            }

            // Rows without a data-select-row checkbox are intentionally skipped (not selectable).
            if (checkboxes.length > 0) {
                rowCheckboxes.push(checkboxes[0]);
            }
        });

        return rowCheckboxes;
    }

    #setupHTML() {

        // If the table should be responsive, add a data-title attribute on cells, which is used by
        // the styling to show a heading in the responsive version of the table.

        if (this.responsive === null) return;

        // The data-title attribute should only be added when the table has header elements

        const table = this.#getTable();
        if (!table) return;

        const thead = table.querySelector(':scope > thead');
        if (!thead) return;

        let headerCells = thead.querySelectorAll('th');
        if (headerCells.length === 0) {
            headerCells = thead.querySelectorAll('td');
        }
        if (headerCells.length === 0) return;

        // Only consider rows whose cells line up one-to-one with the header cells.
        const bodyRows = table.querySelectorAll(':scope > tbody > tr');

        bodyRows.forEach(rowEl => {
            const cellEls = rowEl.children;
            if (cellEls.length !== headerCells.length) return; // Cell count doesn't match the header so the row is ignored.

            headerCells.forEach((headerCellEl, i) => {
                // Only real <th> headers count as a label. <td> fallback headers and screen-reader-only
                // headers (sr-header) are not shown visually, so they're not used for the data-title either.
                if (headerCellEl.tagName !== 'TH' || headerCellEl.classList.contains('sr-header')) return;

                // Never overwrite a data-title already set.
                if (cellEls[i].hasAttribute('data-title')) return;

                // When the table has selectable rows, the select-all checkbox in the column's header 
                // (e.g. labelled "Vælg alle rækker") does not describe what each row's own checkbox does, 
                // so use that row's own label instead (e.g. "Vælg række").
                const selectAllCheckbox = headerCellEl.querySelector('input[type="checkbox"][data-select-all]');

                if (selectAllCheckbox) {
                    const rowLabel = cellEls[i].querySelector('label');
                    if (rowLabel) {
                        cellEls[i].setAttribute('data-title', rowLabel.textContent.trim());
                    }
                    return;
                }

                // Sortable columns wrap their label in a button with a sort icon. If there is a sort button, 
                // use the button's own text (not the icon) as the title.
                const sortButton = headerCellEl.querySelector('.button.button-unstyled');
                const title = sortButton ? sortButton.firstChild.textContent : headerCellEl.textContent;

                // Add the data-title attribute to the cell so the styling can use it.
                cellEls[i].setAttribute('data-title', title);
            });
        });
    }

    #updateSelectRowCheckboxes(isChecked) {
        const selectAllCheckbox = this.#getSelectAllCheckbox();
        selectAllCheckbox?.classList.remove('mixed');

        this.#getRowCheckboxes().forEach(checkbox => {
            checkbox.checked = isChecked;
        });
    }

    #updateSelectAllCheckboxState() {
        const selectAllCheckbox = this.#getSelectAllCheckbox();
        if (!selectAllCheckbox) return;

        const rowCheckboxes = this.#getRowCheckboxes();
        const totalCheckboxes = rowCheckboxes.length;
        const checkedNumber = Array.from(rowCheckboxes).filter(checkbox => checkbox.checked).length;

        if (checkedNumber === totalCheckboxes) {
            selectAllCheckbox.classList.remove('mixed');
            selectAllCheckbox.indeterminate = false;
            selectAllCheckbox.checked = true;
        } 
        else if (checkedNumber === 0) {
            selectAllCheckbox.classList.remove('mixed');
            selectAllCheckbox.indeterminate = false;
            selectAllCheckbox.checked = false;
        } 
        else {
            selectAllCheckbox.classList.add('mixed');
            selectAllCheckbox.indeterminate = true;
        }
    }

    #dispatchSelectionChanged() {
        const rowCheckboxes = this.#getRowCheckboxes();
        const totalCheckboxes = rowCheckboxes.length;
        const checkedNumber = Array.from(rowCheckboxes).filter(checkbox => checkbox.checked).length;

        // Skip the event dispatch if nothing actually changed since the last dispatch to avoid
        // infinite looping in the the MutationObserver.
        if (checkedNumber === this.#lastDispatchedCheckedNumber && totalCheckboxes === this.#lastDispatchedTotalCheckboxes) {
            return;
        }

        this.#lastDispatchedCheckedNumber = checkedNumber;
        this.#lastDispatchedTotalCheckboxes = totalCheckboxes;

        this.dispatchEvent(new CustomEvent('fds-table-selection-changed', {
            bubbles: true,
            detail: { checkedNumber, totalCheckboxes }
        }));
    }

    #ensureTabIndexForScroll() {
        // tabindex is a common attribute and could have been added by a developer. 
        // Set it, if it is missing, but never remove it.
        if (this.horizontalScroll && !this.hasAttribute('tabindex')) {
            this.setAttribute('tabindex', '0');
        }
    }

    #addEventListeners() {
        this.addEventListener('change', this.#handleSelectableChange);
    }

    #removeEventListeners() {
        this.removeEventListener('change', this.#handleSelectableChange);
    }

    #connectMutationObserver() {
        if (this.#mutationObserver) return;
        this.#mutationObserver = new MutationObserver(this.#handleMutations);
        this.#mutationObserver.observe(this, tableMutationObserverConfig);
        this.#handleMutations(); // Catch up on any changes made while the observer was disconnected
    }

    #disconnectMutationObserver() {
        if (this.#mutationObserver) {
            this.#mutationObserver.disconnect();
            this.#mutationObserver = null;
        }
    }

    // #endregion

    // #region - PUBLIC METHODS -------------------------------------------------------------------------

    /**
     * Update table manually. Useful for tables where `observe-mutations` is not enabled.
     */
    update() {
        this.#setupHTML();
    }

    // #endregion

    // #region - ADDED TO DOCUMENT --------------------------------------------------------------------------

    connectedCallback() {
        this.#setupHTML();
        if (this.observeMutations) this.#connectMutationObserver();
        if (this.selectable) {
            this.#addEventListeners();
            this.#updateSelectAllCheckboxState();
        }
        this.#ensureTabIndexForScroll();
        this.#initialized = true;
    }

    // #endregion

    // #region - REMOVED FROM DOCUMENT ----------------------------------------------------------------------

    disconnectedCallback() {
        this.#removeEventListeners();
        this.#disconnectMutationObserver();
        this.#initialized = false;
    }

    // #endregion

    // #region - ATTRIBUTE(S) CHANGED -----------------------------------------------------------------------

    attributeChangedCallback(attribute, oldValue, newValue) {
        if (!this.#initialized) return;
        if (oldValue === newValue) return;

        switch (attribute) {
            case 'responsive':

                this.#setupHTML();
                break;

            case 'observe-mutations':

                this.observeMutations ? this.#connectMutationObserver() : this.#disconnectMutationObserver();
                break;

            case 'selectable':

                if (this.selectable) {
                    this.#addEventListeners();
                    this.#updateSelectAllCheckboxState();
                } 
                else {
                    this.#removeEventListeners();
                }
                break;

            case 'horizontal-scroll':

                this.#ensureTabIndexForScroll();
                break;
        }
    }

    // #endregion
}

function registerTable() {
    if (!customElements.get('fds-table')) {
        customElements.define('fds-table', FDSTable);
    }
}

export default registerTable;
