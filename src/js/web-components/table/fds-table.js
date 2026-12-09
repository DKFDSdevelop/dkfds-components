class FDSTable extends HTMLElement {

    // #region - ATTRIBUTES (can invoke attributeChangedCallback()) -----------------------------------------

    static observedAttributes = ['responsive'];

    // #endregion

    // #region - GETTERS AND SETTERS ------------------------------------------------------------------------

    get responsive() {
        if (!this.hasAttribute('responsive')) return null;

        const value = this.getAttribute('responsive');
        return (value === 'sm' || value === 'md' || value === 'lg') ? value : '';
    }
    set responsive(value) { value == null ? this.removeAttribute('responsive') : this.setAttribute('responsive', value); }

    // #endregion

    // #region - PRIVATE INSTANCE FIELDS --------------------------------------------------------------------

    #initialized = false;

    // #endregion

    // #region - PRIVATE METHODS ----------------------------------------------------------------------------

    // Only looks for a direct child <table>.
    #getTable() {
        return this.querySelector(':scope > table');
    }

    #setupHTML() {
        // TO DO
    }

    // #endregion

    // #region - ADDED TO DOCUMENT --------------------------------------------------------------------------

    connectedCallback() {
        this.#setupHTML();
        this.#initialized = true;
    }

    // #endregion

    // #region - REMOVED FROM DOCUMENT ----------------------------------------------------------------------

    disconnectedCallback() {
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
