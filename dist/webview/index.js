import { BASE_URL } from '../types/index.js';
import { Webview } from 'webview-bun';
export class WebviewScraper {
    webview = null;
    timeout;
    constructor(options = {}) {
        this.timeout = options.timeout ?? 30000;
    }
    async init() {
        this.webview = new Webview();
    }
    async getPageContent(url) {
        if (!this.webview) {
            await this.init();
        }
        const webview = this.webview;
        await webview.navigate(url);
        await this.waitForPageLoad();
        const html = await this.eval('document.documentElement.outerHTML');
        return html;
    }
    async waitForPageLoad() {
        await this.eval(`new Promise((resolve) => {
				if (document.readyState === 'complete') {
					resolve(true)
					return
				}
				window.addEventListener('load', () => resolve(true))
			})`);
    }
    async eval(script) {
        if (!this.webview) {
            throw new Error('Webview not initialized');
        }
        const result = (await this.webview.eval(script));
        return result;
    }
    async waitForSelector(selector, timeout = this.timeout) {
        return await this.eval(`
			new Promise((resolve) => {
				const start = Date.now()
				const check = () => {
					if (document.querySelector('${selector}')) {
						resolve(true)
						return
					}
					if (Date.now() - start > ${timeout}) {
						resolve(false)
						return
					}
					setTimeout(check, 100)
				}
				check()
			})
		`);
    }
    async click(selector) {
        await this.eval(`
			document.querySelector('${selector}')?.click()
		`);
    }
    async fillInput(selector, value) {
        await this.eval(`
			const el = document.querySelector('${selector}')
			if (el) {
				el.value = '${value.replace(/'/g, "\\'")}'
				el.dispatchEvent(new Event('input', { bubbles: true }))
				el.dispatchEvent(new Event('change', { bubbles: true }))
			}
		`);
    }
    async scrollToBottom() {
        await this.eval('window.scrollTo(0, document.body.scrollHeight)');
    }
    async waitForNetworkIdle(timeout = this.timeout) {
        await this.eval(`
			new Promise((resolve) => {
				let timeoutId
				const check = () => {
					clearTimeout(timeoutId)
					if (document.readyState === 'complete') {
						setTimeout(resolve, 500)
						return
					}
					timeoutId = setTimeout(check, 100)
				}
				check()
			})
		`);
    }
    async extractLinks(selector) {
        return await this.eval(`
			Array.from(document.querySelectorAll('${selector}')).map(el => {
				if (el.href) return el.href
				return el.getAttribute('href') || ''
			}).filter(href => href)
		`);
    }
    async extractText(selector) {
        return await this.eval(`
			Array.from(document.querySelectorAll('${selector}')).map(el => el.textContent?.trim() || '')
		`);
    }
    async extractAttribute(selector, attr) {
        return await this.eval(`
			Array.from(document.querySelectorAll('${selector}')).map(el => el.getAttribute('${attr}') || '')
		`);
    }
    close() {
        if (this.webview) {
            this.webview.destroy();
            this.webview = null;
        }
    }
    destroy() {
        this.close();
    }
}
let globalScraper = null;
export async function getPageWithWebview(url) {
    if (!globalScraper) {
        globalScraper = new WebviewScraper();
        await globalScraper.init();
    }
    const html = await globalScraper.getPageContent(url);
    return html;
}
export async function closeWebview() {
    if (globalScraper) {
        globalScraper.close();
        globalScraper = null;
    }
}
