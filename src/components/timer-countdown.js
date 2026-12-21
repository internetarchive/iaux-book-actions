import { html, css, LitElement } from 'lit';

/**
 * Debug readout of the time left on a loan. Hidden unless the parent
 * <ia-book-actions> has the `show-debug-timer` attribute.
 */
export default class TimerCountdown extends LitElement {
  static get properties() {
    return {
      secondsLeftOnLoan: { type: Number },
    };
  }

  constructor() {
    super();

    this.secondsLeftOnLoan = 0;
  }

  get minutesLeftOnLoan() {
    let timeLeft = Math.round(this.secondsLeftOnLoan);

    // convert time from second to minute
    timeLeft = Math.ceil(timeLeft / 60);

    if (timeLeft < 10) {
      timeLeft = `0:0${timeLeft}`;
    } else if (timeLeft === 60) {
      timeLeft = `1:00`;
    } else {
      timeLeft = `0:${timeLeft}`;
    }
    return timeLeft;
  }

  /**
   * get remaining time with timeunit
   *
   * @memberof TimerCountdown
   * @return string - minutes left
   */
  get remainingTime() {
    const unitOfTime = 'minute';
    const timeLeft = this.minutesLeftOnLoan;

    return timeLeft !== 1
      ? `${timeLeft} ${unitOfTime}s`
      : `${timeLeft} ${unitOfTime}`;
  }

  render() {
    return html`
      <div role="timer">
        <span>${this.minutesLeftOnLoan} - </span>
        <span class="second">${Number(this.secondsLeftOnLoan)}</span>
        <span class="sr-only">${this.remainingTime} left</span>
      </div>
    `;
  }

  static get styles() {
    return css`
      :host {
        margin-left: 10px;
        white-space: nowrap;
      }

      .sr-only {
        position: absolute;
        left: -9999px;
        width: 1px;
        height: 1px;
        margin: 0;
        padding: 0;
        border: none;
        overflow: hidden;
      }
    `;
  }
}

window.customElements.define('timer-countdown', TimerCountdown);
