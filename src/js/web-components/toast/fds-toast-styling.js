export const styles = `
    *,
    *::before,
    *::after {
        box-sizing: border-box;
    }

    :host {
        display: block;
        margin-bottom: 16px;
    }

    :host([data-visibility="hidden"]) {
        display: none;
    }

    [hidden]:not([hidden=false]){
        display:none !important;
    }

    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip-path: inset(50%);
        border: 0;
        user-select: none;
        white-space: nowrap;
    }

    .toast {
        display: flex;
        width: 100%;
        max-width: 100%;
        background-color: #FFFFFF;
        border-radius: 8px;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
        opacity: 0;
        transition: opacity .15s linear;
    }

    :host([data-visibility="visible"]) .toast {
        opacity: 1;
    }

    @media (min-width: 768px) {
        .toast {
            width: 464px;
        }
    }

    .toast-icon-wrapper {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        padding: 0 14px;
        border-radius: 8px 0 0 8px;
    }

    .toast-info {
        background-color: var(--toast-info-background-color);
    }

    .toast-success {
        background-color: var(--toast-success-background-color);
    }

    .toast-warning {
        background-color: var(--toast-warning-background-color);
    }

    .toast-error {
        background-color: var(--toast-error-background-color);
    }

    .toast-info .toast-icon-wrapper {
        background-color: var(--toast-info-icon-background-color);
    }

    .toast-success .toast-icon-wrapper {
        background-color: var(--toast-success-icon-background-color);
    }

    .toast-warning .toast-icon-wrapper {
        background-color: var(--toast-warning-icon-background-color);
    }

    .toast-error .toast-icon-wrapper {
        background-color: var(--toast-error-icon-background-color);
    }

    .toast-icon {
        width: 28px;
        height: 28px;
        fill: #FFFFFF;
    }

    .toast-warning .toast-icon {
        fill: #1a1a1a;
    }

    .toast-message {
        padding: 16px;
        position: relative;
        width: 100%;
    }

    .toast-close {
        position: absolute;
        top: 16px;
        right: 16px;
        background: none;
        border: 0;
        padding: 0;
        margin: 0;
        cursor: pointer;
        line-height: 2rem;
        height: 24px;
    }

    .toast-close .icon-svg {
        width: 24px;
        height: 24px;
    }

    .toast-close:focus {
        outline: 3px solid var(--color-gray-600);
        outline-offset: 1px;
    }

    slot[name="heading"]::slotted(*),
    slot[name="content"]::slotted(*) {
        display: block !important;
        margin-right: 32px;
    }

    slot[name="heading"]::slotted(*) {
        font-size: 1.6rem !important;
        line-height: 2.4rem !important;
        font-weight: 700 !important;
        margin-top: 0 !important;
        margin-bottom: 0 !important;
    }

    slot[name="content"]::slotted(*) {
        margin-top: 0 !important;
        margin-bottom: 0 !important;
    }
`;
