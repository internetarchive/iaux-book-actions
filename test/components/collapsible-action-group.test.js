import { html, fixture, expect } from '@open-wc/testing';
import '../../src/components/collapsible-action-group.js';

const container = ({
  primaryActions = [
    {
      analyticsEvent: { action: 'Browse', category: 'Lending' },
      className: 'ia-button primary',
      text: 'Borrow',
      id: 'browseBook',
    },
    {
      analyticsEvent: { action: 'Borrow', category: 'Lending' },
      className: 'ia-button primary',
      text: 'Borrow for 14 days',
      id: 'borrowBook',
    },
  ],
  secondaryActions = [
    {
      analyticsEvent: { action: '', category: '' },
      className: 'ia-button dark',
      text: 'Purchase',
    },
  ],
  borrowType = '',
} = {}) =>
  html`<collapsible-action-group
    .primaryActions=${primaryActions}
    .secondaryActions=${secondaryActions}
    .borrowType=${borrowType}
    .returnUrl=${'https://openlibrary.org'}
  ></collapsible-action-group>`;

describe('<collapsible-action-group>', () => {
  it('check primary action button section is rendered', async () => {
    const el = await fixture(container());
    const primaryActionContainer = el.shadowRoot.querySelector('.primary');
    expect(primaryActionContainer.classList.contains('action-buttons')).to.be
      .true;

    const primaryButton = primaryActionContainer.querySelector('.ia-button');
    expect(primaryButton.innerText).to.equal('Borrow');
  });

  it('check if loader is active and action-group is disabled', async () => {
    const el = await fixture(container());

    const primaryActionContainer = el.shadowRoot.querySelector('.primary');
    primaryActionContainer
      .querySelector('.ia-button')
      .dispatchEvent(new CustomEvent('toggle-loader'));
    el.disabled = true;
    await el.updateComplete;

    expect(el.disabled).to.be.true;
    expect(el.shadowRoot.querySelector('div').classList.contains('disabled')).to
      .be.true;
  });

  it('fires analytics events', async () => {
    const el = await fixture(container());
    const primaryActionContainer = el.shadowRoot.querySelector('.primary');
    expect(primaryActionContainer.classList.contains('action-buttons')).to.be
      .true;

    let eName;
    let eAnalytics;
    const manualClickStub = (eventName, gaEvent) => {
      eName = eventName;
      eAnalytics = gaEvent;
    };

    el.clickHandler = manualClickStub;
    await el.updateComplete;

    const primaryButton = primaryActionContainer.querySelector('.ia-button');
    primaryButton.dispatchEvent(new Event('click'));
    await el.updateComplete;

    expect(eName).to.equal('browseBook');
    expect(eAnalytics.category).to.equal('Lending');
    expect(eAnalytics.action).to.equal('Browse');
  });
  it('receives `loanUrl`', async () => {
    const el = await fixture(container());
    expect(el.returnUrl).to.equal('https://openlibrary.org');
  });

  describe('collapsing in narrow containers', () => {
    const makeAction = id => ({ id, text: id, className: 'primary' });
    const primaryActions = [makeAction('browse'), makeAction('borrow')];
    const secondaryActions = [makeAction('admin'), makeAction('purchase')];

    const getTexts = (el, section) =>
      [...el.shadowRoot.querySelectorAll(`.${section} .ia-button`)]
        .filter(button => !button.classList.contains('down-arrow'))
        .map(button => button.innerText.trim() || button.textContent.trim());

    const createGroup = ({ width, hasAdminAccess = false }) =>
      fixture(html`<collapsible-action-group
        .primaryActions=${primaryActions}
        .secondaryActions=${secondaryActions}
        .width=${width}
        ?hasAdminAccess=${hasAdminAccess}
      ></collapsible-action-group>`);

    it('merges secondary actions into the dropdown', async () => {
      const el = await createGroup({ width: 500 });
      expect(getTexts(el, 'primary')).to.deep.equal([
        'browse',
        'borrow',
        'admin',
        'purchase',
      ]);
      expect(getTexts(el, 'secondary')).to.deep.equal([]);
    });

    it('stays collapsed when the action lists are set again', async () => {
      const el = await createGroup({ width: 500 });
      el.primaryActions = [...primaryActions];
      el.secondaryActions = [...secondaryActions];
      await el.updateComplete;
      expect(getTexts(el, 'primary').length).to.equal(4);
      expect(getTexts(el, 'secondary')).to.deep.equal([]);
    });

    it('expands again when the container widens', async () => {
      const el = await createGroup({ width: 500 });
      el.width = 1000;
      await el.updateComplete;
      expect(getTexts(el, 'primary')).to.deep.equal(['browse', 'borrow']);
      expect(getTexts(el, 'secondary')).to.deep.equal(['admin', 'purchase']);
    });

    it('keeps admin access first across resizes', async () => {
      const el = await createGroup({ width: 500, hasAdminAccess: true });
      const expected = ['admin', 'browse', 'borrow', 'purchase'];
      expect(getTexts(el, 'primary')).to.deep.equal(expected);
      el.width = 490;
      await el.updateComplete;
      expect(getTexts(el, 'primary')).to.deep.equal(expected);
    });
  });
});
