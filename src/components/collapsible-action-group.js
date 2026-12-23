import { html } from 'lit';
import { nothing } from 'lit/html.js';
import { classMap } from 'lit/directives/class-map.js';

import ActionsHandler from '../core/services/actions-handler/actions-handler.js';

import buttonBaseStyle from '../assets/styles/ia-button.js';
import CollapsibleActionGroupStyle from '../assets/styles/collapsible-action-group.js';

import { tabletContainerWidth } from '../core/config/constants.js';
import { purchaseIcon } from '../assets/data/purchase.js';
import {
  dropdownOpened,
  dropdownClosed,
} from '../assets/data/dropdown-arrow.js';

export class CollapsibleActionGroup extends ActionsHandler {
  static get properties() {
    return {
      userid: { type: String },
      identifier: { type: String },
      primaryActions: { type: Array },
      secondaryActions: { type: Array },
      primaryColor: { type: String },
      dropdownState: { type: String },
      width: { type: Number },
      hasAdminAccess: { type: Boolean },
      dropdownArrow: { type: String },
      disabled: { type: Boolean },
      returnUrl: { type: String },
      autoRenew: { type: Boolean },
      loanRenewType: { type: String },
      autoReturn: { type: Boolean },
      returnNow: { type: Boolean },
    };
  }

  constructor() {
    super();
    this.userid = '';
    this.identifier = '';
    this.primaryActions = [];
    this.secondaryActions = [];
    this.shownPrimaryActions = [];
    this.shownSecondaryActions = [];
    this.primaryColor = '';
    this.dropdownState = 'close';
    this.width = 0;
    this.hasAdminAccess = false;
    this.dropdownArrow = dropdownClosed;
    this.initialButton = false;
    this.title = '';
    this.loaderIcon = 'https://archive.org/upload/images/tree/loading.gif';
    this.disabled = false;
    this.returnUrl = '';
    this.autoRenew = false;
    this.loanRenewType = '';
    this.autoReturn = false;
    this.returnNow = false;
  }

  willUpdate() {
    this.arrangeActions();
  }

  updated(changed) {
    if (changed.has('autoRenew') && this.autoRenew) {
      this.dispatchLoanEvent('autoRenew', { renewType: this.loanRenewType });
    }

    const requestingAutoreturn = changed.has('autoReturn') && this.autoReturn;
    if (requestingAutoreturn) {
      this.dispatchLoanEvent('autoReturn');
    }

    if (changed.has('returnNow') && this.returnNow && !requestingAutoreturn) {
      this.dispatchLoanEvent('returnNow', { borrowType: 'browse' });
    }
  }

  /**
   * dispatch event when book is auto auto-renewed / auto-returned / returned
   * listen these events in action-handler.js to execute ajax call on petabox.
   * @see ActionsHandler
   *
   * @param {string} event - autoRenew|autoReturn|returnNow
   * @memberof CollapsibleActionGroup
   */
  dispatchLoanEvent(event, detail) {
    this.dispatchEvent(new CustomEvent(event, { detail }));
  }

  /**
   * Work out which actions to show where. In narrow containers, the secondary
   * actions are merged into the primary actions' dropdown.
   *
   * primaryActions and secondaryActions belong to the parent, which sets them
   * again on each of its renders, so they must not be overwritten here.
   */
  arrangeActions() {
    this.shownPrimaryActions = this.primaryActions;
    this.shownSecondaryActions = this.secondaryActions;

    if (!this.isBelowTabletContainer || !this.primaryActions.length) return;

    const [firstSecondary, ...otherSecondary] = this.secondaryActions;
    // For admins, the first secondary action (admin access) leads the list
    this.shownPrimaryActions =
      this.hasAdminAccess && firstSecondary
        ? [firstSecondary, ...this.primaryActions, ...otherSecondary]
        : [...this.primaryActions, ...this.secondaryActions];
    this.shownSecondaryActions = [];
  }

  render() {
    return html`
      <div
        class="${classMap({
          actiongroup: true,
          disabled: this.disabled,
        })}"
      >
        ${this.getLoaderIcon}
        <section class="action-buttons primary">
          ${this.renderPrimaryActions}
        </section>
        <section class="action-buttons secondary">
          ${this.renderSecondaryActions}
        </section>
      </div>
    `;
  }

  get renderPrimaryActions() {
    if (this.shownPrimaryActions.length === 0) return nothing;

    if (this.dropdownState === 'close') {
      this.primaryColor = this.shownPrimaryActions[0].className;
    }

    // If its single action, let just not show dropdown list
    if (this.shownPrimaryActions.length === 1) {
      return this.initialActionTemplate;
    }

    return html`
      ${this.initialActionTemplate}
      <button
        class="ia-button ${this.primaryColor} down-arrow"
        @click=${this.toggleDropdown}
      >
        ${this.dropdownArrow}
      </button>

      <ul class="dropdown-content ${this.dropdownState}">
        ${this.getPrimaryItems}
      </ul>
    `;
  }

  get renderSecondaryActions() {
    if (!this.shownSecondaryActions.length) return nothing;

    return this.shownSecondaryActions.map(action =>
      this.renderActionButton(action)
    );
  }

  /**
   * Render action as a link for secondary actions like admin, printdisability links.
   * @param { Object } action
   * @param { Boolean } initialButton
   * @returns { HTMLElement }
   */
  renderActionLink(action, initialButton = false) {
    return html`<span class="${this.getDeviceType} ${action.className}">
      <a
        class="ia-button ${action.className} ${initialButton ? 'initial' : ''}"
        href="${action.url}"
        target=${action.target}
        @click=${() => {
          this.clickHandler(
            action.id,
            action.analyticsEvent,
            action?.borrowType
          );
        }}
      >
        ${action.id === 'purchaseBook' ? purchaseIcon : ''} ${action.text}
        <small>${action.subText}</small>
      </a>
    </span>`;
  }

  /**
   * Render action as a button for primary actions like browse, borrow, join waitlist etc...
   * @param { Object } action
   * @param { Boolean } initialButton
   * @returns { HTMLElement }
   */
  renderActionButton(action, initialButton = false) {
    if (action.url) return this.renderActionLink(action, initialButton);
    const { analyticsEvent } = action;
    return html`<button
      class="ia-button ${action.className} ${initialButton ? 'initial' : ''}"
      @click=${() => {
        this.clickHandler(action.id, analyticsEvent, action?.borrowType);
      }}
    >
      ${action.text}
    </button>`;
  }

  /**
   * Dispatches click events when patron clicks on action buttons
   * @param { string } eventName - actions like 'browseBook', 'borrowBook' etc...
   * @param { object } gaEvent - contains analytics event action and category
   *   @param { string } gaEvent.category
   *   @param { string } gaEvent.action
   * @param { string } borrowType browse|borrow
   * @fires CollapsibleActionGroup#{eventName} - (will be browseBook, borrowBook etc...)
   */
  clickHandler(eventName, gaEvent, borrowType = '') {
    this.dropdownState = 'close';
    this.dropdownArrow = dropdownClosed;

    if (!gaEvent || !eventName) return;
    const { category, action } = gaEvent;
    this.dispatchEvent(
      new CustomEvent(eventName, {
        detail: {
          event: { category, action },
          borrowType,
        },
      })
    );
  }

  /**
   * get first primary action to render just before dropdown button
   * @returns { HTMLElement }
   */
  get initialActionTemplate() {
    this.initialButton = false;
    if (this.shownPrimaryActions.length > 1) {
      this.initialButton = true;
    }

    return this.renderActionButton(
      this.shownPrimaryActions[0],
      this.initialButton
    );
  }

  get getPrimaryItems() {
    return this.shownPrimaryActions
      .slice(1)
      .map(
        action =>
          html`<li>${this.renderActionButton(action, this.initialButton)}</li>`
      );
  }

  /**
   * get loader icon when task is in-progress
   * @returns { HTMLElement }
   */
  get getLoaderIcon() {
    return html`<img
      class="${classMap({
        actionloader: true,
        disabled: this.disabled,
      })}"
      alt=""
      src="${this.loaderIcon}"
    />`;
  }

  /**
   * check if device is below tablet
   * @returns { Boolean }
   */
  get isBelowTabletContainer() {
    return this.width <= tabletContainerWidth;
  }

  /**
   * get device type as per container width
   * @returns { String } mobile | desktop
   */
  get getDeviceType() {
    return this.isBelowTabletContainer ? 'mobile' : 'desktop';
  }

  /**
   * toggle dropdown and its icon state
   */
  toggleDropdown() {
    if (this.dropdownState === 'open') {
      this.dropdownState = 'close';
      this.dropdownArrow = dropdownClosed;
      this.primaryColor = this.shownPrimaryActions[0].className;
    } else {
      this.dropdownState = 'open';
      this.dropdownArrow = dropdownOpened;
      this.primaryColor = 'dark';
    }
  }

  static get styles() {
    return [buttonBaseStyle, CollapsibleActionGroupStyle];
  }
}

window.customElements.define(
  'collapsible-action-group',
  CollapsibleActionGroup
);
