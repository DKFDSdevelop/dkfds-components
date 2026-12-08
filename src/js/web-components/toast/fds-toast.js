import * as CE from '../custom-element-utils';
import { generateAndVerifyUniqueId } from '../../utils/generate-unique-id';
import { styles } from './fds-toast-styling';

const sheet = new CSSStyleSheet();
sheet.replaceSync(styles);

const DEFAULT_VARIANT = 'info';
const DEFAULT_CLOSE_LABEL = 'Luk';

const ICONS = {
    info: 'M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z',
    success: 'm424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z',
    warning: 'm40-120 440-760 440 760H40Zm138-80h604L480-720 178-200Zm302-40q17 0 28.5-11.5T520-280q0-17-11.5-28.5T480-320q-17 0-28.5 11.5T440-280q0 17 11.5 28.5T480-240Zm-40-120h80v-200h-80v200Zm40-100Z',
    error: 'M480-280q17 0 28.5-11.5T520-320q0-17-11.5-28.5T480-360q-17 0-28.5 11.5T440-320q0 17 11.5 28.5T480-280Zm-40-160h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z',
    close: 'm256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z'
};

const ICON_LABELS = {
    info: 'Information',
    success: 'Succes',
    warning: 'Advarsel',
    error: 'Fejl',
};

const mutationObserverConfig = {
    childList: true,
    subtree: true,
    characterData: true,
};

class FDSToast extends HTMLElement {

    // #region - ATTRIBUTES (can invoke attributeChangedCallback()) -----------------------------------------

    static observedAttributes = ['variant', 'close-label'];

    // #endregion

    // #region - GETTERS AND SETTERS ------------------------------------------------------------------------

    get variant() { return this.getAttribute('variant') || DEFAULT_VARIANT; }
    set variant(value) { this.setAttribute('variant', value); }

    get closeLabel() { return this.getAttribute('close-label') || DEFAULT_CLOSE_LABEL; }
    set closeLabel(value) { value == null ? this.removeAttribute('close-label') : this.setAttribute('close-label', value); }

    get defaultVisibility() { return this.getAttribute('default-visibility'); }
    set defaultVisibility(value) { value == null ? this.removeAttribute('default-visibility') : this.setAttribute('default-visibility', value); }

    // #endregion

    // #region - PRIVATE INSTANCE FIELDS --------------------------------------------------------------------

    #initialized = false;
    #mutationObserver = null;

    // #endregion

    // #region - PRIVATE EVENT HANDLERS ---------------------------------------------------------------------

    #handleCloseClick = () => {
        this.hide();
    };

    #handleMutations = () => {
        this.#applyCloseDescription();
    };

    // #endregion

    // #region - PRIVATE METHODS ----------------------------------------------------------------------------

    #setupHTML() {
        // --- Wrapper ---
        let toast = this.shadowRoot.querySelector('.toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.classList.add('toast');
            this.shadowRoot.appendChild(toast);
        }

        // --- Icon wrapper ---
        let toastIconWrapper = toast.querySelector(':scope > .toast-icon-wrapper');
        if (!toastIconWrapper) {
            toastIconWrapper = document.createElement('div');
            toastIconWrapper.classList.add('toast-icon-wrapper');
            toast.insertBefore(toastIconWrapper, toast.firstChild);
        }

        // --- Icon slot ---
        if (!toastIconWrapper.querySelector(':scope > slot[name="icon"]')) {
            const iconSlot = document.createElement('slot');
            iconSlot.name = 'icon';
            toastIconWrapper.appendChild(iconSlot);
        }

        // --- Message wrapper ---
        let toastMessage = toast.querySelector(':scope > .toast-message');
        if (!toastMessage) {
            toastMessage = document.createElement('div');
            toastMessage.classList.add('toast-message');
            toast.appendChild(toastMessage);
        }

        // --- Heading slot ---
        if (!toastMessage.querySelector(':scope > slot[name="heading"]')) {
            const headingSlot = document.createElement('slot');
            headingSlot.name = 'heading';
            toastMessage.appendChild(headingSlot);
        }

        // --- Content slot ---
        if (!toastMessage.querySelector(':scope > slot[name="content"]')) {
            const contentSlot = document.createElement('slot');
            contentSlot.name = 'content';
            toastMessage.appendChild(contentSlot);
        }

        // --- Close button ---
        let closeButton = toastMessage.querySelector(':scope > .toast-close');
        if (!closeButton) {
            closeButton = document.createElement('button');
            closeButton.type = 'button';
            closeButton.classList.add('toast-close');

            const icon = CE.createSvgIcon(ICONS['close']);
            closeButton.appendChild(icon);

            const label = document.createElement('span');
            label.classList.add('sr-only');
            closeButton.appendChild(label);

            toastMessage.appendChild(closeButton);
        }

        // --- Close button description ---
        let closeDescription = toastMessage.querySelector(':scope > .toast-close-description');
        if (!closeDescription) {
            closeDescription = document.createElement('span');
            closeDescription.classList.add('toast-close-description');
            closeDescription.hidden = true; // The description is only relevant in context of the close button. Hide the description from a screen reader in Browse Mode.
            toastMessage.appendChild(closeDescription);
        }

        this.#applyVariant();
        this.#applyIcon();
        this.#applyCloseLabel();
        this.#applyCloseDescription();

        // --- Visibility state ---
        if (!this.hasAttribute('data-visibility')) {
            this.setAttribute('data-visibility', this.defaultVisibility === 'visible' ? 'visible' : 'hidden');
        }
    }

    #applyVariant() {
        const toast = this.shadowRoot.querySelector('.toast');
        toast.className = 'toast';
        toast.classList.add(`toast-${this.variant}`);
    }

    #applyIcon() {
        const iconSlot = this.shadowRoot.querySelector('slot[name="icon"]');
        if (iconSlot.assignedNodes().length > 0) return;

        iconSlot.innerHTML = '';

        const pathD = ICONS[this.variant] || ICONS[DEFAULT_VARIANT];
        const icon = CE.createSvgIcon(pathD);
        icon.classList.add('toast-icon');
        icon.removeAttribute('aria-hidden');
        icon.setAttribute('role', 'img');
        icon.setAttribute('aria-label', ICON_LABELS[this.variant] || ICON_LABELS[DEFAULT_VARIANT]);

        iconSlot.appendChild(icon);
    }

    #applyCloseLabel() {
        const label = this.shadowRoot.querySelector('.toast-close > span');
        if (!label) return;

        label.textContent = this.closeLabel;
    }

    #applyCloseDescription() {
        const closeButton = this.shadowRoot.querySelector('.toast-close');
        const closeDescription = this.shadowRoot.querySelector('.toast-close-description');
        const heading = this.querySelector(':scope > [slot="heading"]');

        if (!heading) {
            closeDescription.textContent = '';
            closeButton.removeAttribute('aria-describedby');
            return;
        }

        if (!closeDescription.id) {
            closeDescription.id = generateAndVerifyUniqueId('toast-close-description-');
        }

        closeDescription.textContent = heading.textContent;
        closeButton.setAttribute('aria-describedby', closeDescription.id);
    }

    #addEventListeners() {
        this.shadowRoot.querySelector('.toast-close').addEventListener('click', this.#handleCloseClick);
    }

    #removeEventListeners() {
        this.shadowRoot.querySelector('.toast-close')?.removeEventListener('click', this.#handleCloseClick);
    }

    #connectMutationObserver() {
        if (this.#mutationObserver) return;
        this.#mutationObserver = new MutationObserver(this.#handleMutations);
        this.#mutationObserver.observe(this, mutationObserverConfig);
    }

    #disconnectMutationObserver() {
        if (this.#mutationObserver) {
            this.#mutationObserver.disconnect();
            this.#mutationObserver = null;
        }
    }

    #init() {
        if (this.#initialized) return;

        this.#setupHTML();
        this.#addEventListeners();
        this.#connectMutationObserver();
        this.#initialized = true;
    }

    // #endregion

    // #region - CONSTRUCTOR (do not access or add attributes in the constructor) ---------------------------

    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.shadowRoot.adoptedStyleSheets = [sheet];
    }

    // #endregion

    // #region - PUBLIC METHODS -----------------------------------------------------------------------------

    show() {
        this.setAttribute('data-visibility', 'showing');
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                this.setAttribute('data-visibility', 'visible');
            });
        });
    }

    hide() {
        this.setAttribute('data-visibility', 'hidden');
    }

    // #endregion

    // #region - ADDED TO DOCUMENT --------------------------------------------------------------------------

    connectedCallback() {
        this.#init();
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
            case 'variant':
                this.#applyVariant();
                this.#applyIcon();
                break;
            case 'close-label':
                this.#applyCloseLabel();
                break;
        }
    }

    // #endregion
}

function registerToast() {
    if (!customElements.get('fds-toast')) {
        customElements.define('fds-toast', FDSToast);
    }
}

export default registerToast;
