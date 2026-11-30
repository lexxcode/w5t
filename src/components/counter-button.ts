import { formatCountLabel, incrementCount } from '../counter'

export class CounterButton extends HTMLElement {
    #count = 0
    #button = document.createElement('button')

    constructor() {
        super()
        this.#button.type = 'button'
        this.#button.part.add('button')
        this.#button.addEventListener('click', () => this.#increment())
        this.attachShadow({ mode: 'open' }).append(this.#button)
        this.#render()
    }

    #increment() {
        this.#count = incrementCount(this.#count)
        this.#render()
    }

    #render() {
        this.#button.textContent = formatCountLabel(this.#count)
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'w5t-counter-button': CounterButton
    }
}
