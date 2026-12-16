import { html, css, LitElement, svg } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';
import '@internetarchive/icon-info/icon-info.js';

export class InfoIcon extends LitElement {
  static get properties() {
    return {
      iconClass: { type: String },
    };
  }

  constructor() {
    super();
    this.iconClass = '';
    this.helpURL =
      'https://help.archive.org/help/borrowing-from-the-lending-library';
  }

  render() {
    return html`
      <a
        class="more-info-icon ${this.iconClass}"
        href=${this.helpURL}
        target="_blank"
        title="Get more info on borrowing from The Lending Library"
        data-event-click-tracking="BookReader|BrowsableMoreInfo"
      >
        <ia-icon-info></ia-icon-info>
      </a>
    `;
  }

  get getInfoIcon() {
    return svg`${unsafeHTML(this.icon)}`;
  }

  static get styles() {
    return css`
      /* The icon's SVG paints a black square behind the white circle (the
        black shows through as the "i"); clip to the circle so the square's
        corners don't show on non-black backgrounds. */
      ia-icon-info {
        display: inline-block;
        width: 18px;
        height: 18px;
        border-radius: 50%;
        overflow: hidden;
        vertical-align: middle;
        --iconFillColor: white;
      }
      .more-info-icon img {
        width: 24px;
        height: 24px;
        vertical-align: middle;
        background: white;
      }
      .hidden {
        display: none;
      }
      .visible {
        display: inline-block;
      }
    `;
  }
}

window.customElements.define('info-icon', InfoIcon);
