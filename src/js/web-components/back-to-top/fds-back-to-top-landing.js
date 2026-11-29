const DEFAULT_ANNOUNCEMENT = 'Viser toppen af siden';

class FDSBackToTopLanding extends HTMLElement {

    // #region - PRIVATE INSTANCE FIELDS --------------------------------------------------------------------

    #initialized = false;

    // #endregion

    // #region - PRIVATE EVENT HANDLERS ---------------------------------------------------------------------

    #handleFocus = () => {
        const liveRegion = this.querySelector(':scope > span[aria-live="polite"]');
        if (liveRegion) {
            liveRegion.textContent = DEFAULT_ANNOUNCEMENT;
        }
    };

    #handleBlur = () => {
        const liveRegion = this.querySelector(':scope > span[aria-live="polite"]');
        const focusRegion = this.querySelector(':scope > span.focus');
        if (liveRegion) {
            liveRegion.textContent = '';
            focusRegion.removeAttribute('tabindex');
        }
    };

    // #endregion

    // #region - PRIVATE METHODS ----------------------------------------------------------------------------

    #setupHTML() {
        let liveRegion = this.querySelector(':scope > span[aria-live="polite"]');
        
        if (!liveRegion) {
            liveRegion = document.createElement('span');
            liveRegion.setAttribute('aria-live', 'polite');
            liveRegion.className = 'sr-only';
            this.appendChild(liveRegion);
        }
        liveRegion.textContent = '';

        let focusRegion = this.querySelector(':scope > span.focus');
        if (!focusRegion) {
            focusRegion = document.createElement('span');
            focusRegion.className = 'focus';
            this.appendChild(focusRegion);
        }
    }

    // #endregion

    // #region - PUBLIC METHODS -----------------------------------------------------------------------------

    setFocus() {
        let focusRegion = this.querySelector(':scope > span.focus');
        if (focusRegion) {
            focusRegion.setAttribute('tabindex', '-1');
            focusRegion.focus();
        }
    }

    // #endregion

    // #region - ADDED TO DOCUMENT --------------------------------------------------------------------------

    connectedCallback() {
        if (this.#initialized) return;

        this.#setupHTML();
        this.querySelector(':scope > span.focus')?.addEventListener('focus', this.#handleFocus);
        this.querySelector(':scope > span.focus')?.addEventListener('blur', this.#handleBlur);

        this.#initialized = true;
    }

    // #endregion

    // #region - REMOVED FROM DOCUMENT ----------------------------------------------------------------------

    disconnectedCallback() {
        this.querySelector(':scope > span.focus')?.removeEventListener('focus', this.#handleFocus);
        this.querySelector(':scope > span.focus')?.removeEventListener('blur', this.#handleBlur);
        this.#initialized = false;
    }

    // #endregion
}

function registerBackToTopLanding() {
    if (!customElements.get('fds-back-to-top-landing')) {
        customElements.define('fds-back-to-top-landing', FDSBackToTopLanding);
    }
}

export default registerBackToTopLanding;
