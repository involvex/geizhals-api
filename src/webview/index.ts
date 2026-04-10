import {BASE_URL} from '../types/index.js'
import {Webview} from 'webview-bun'

export interface WebviewScraperOptions {
	headless?: boolean
	userDataDir?: string
	timeout?: number
}

export class WebviewScraper {
	private webview: Webview | null = null
	private timeout: number

	constructor(options: WebviewScraperOptions = {}) {
		this.timeout = options.timeout ?? 30000
	}

	async init(): Promise<void> {
		this.webview = new Webview()
	}

	async getPageContent(url: string): Promise<string> {
		if (!this.webview) {
			await this.init()
		}

		const webview = this.webview!

		await webview.navigate(url)
		await this.waitForPageLoad()

		const html = await this.eval<string>('document.documentElement.outerHTML')
		return html
	}

	private async waitForPageLoad(): Promise<void> {
		await this.eval<boolean>(
			`new Promise((resolve) => {
				if (document.readyState === 'complete') {
					resolve(true)
					return
				}
				window.addEventListener('load', () => resolve(true))
			})`,
		)
	}

	async eval<T>(script: string): Promise<T> {
		if (!this.webview) {
			throw new Error('Webview not initialized')
		}

		const result = (await this.webview.eval(script)) as unknown as T
		return result
	}

	async waitForSelector(
		selector: string,
		timeout = this.timeout,
	): Promise<boolean> {
		return await this.eval<boolean>(`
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
		`)
	}

	async click(selector: string): Promise<void> {
		await this.eval<void>(`
			document.querySelector('${selector}')?.click()
		`)
	}

	async fillInput(selector: string, value: string): Promise<void> {
		await this.eval<void>(`
			const el = document.querySelector('${selector}')
			if (el) {
				el.value = '${value.replace(/'/g, "\\'")}'
				el.dispatchEvent(new Event('input', { bubbles: true }))
				el.dispatchEvent(new Event('change', { bubbles: true }))
			}
		`)
	}

	async scrollToBottom(): Promise<void> {
		await this.eval<void>('window.scrollTo(0, document.body.scrollHeight)')
	}

	async waitForNetworkIdle(timeout = this.timeout): Promise<void> {
		await this.eval<void>(`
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
		`)
	}

	async extractLinks(selector: string): Promise<string[]> {
		return await this.eval<string[]>(`
			Array.from(document.querySelectorAll('${selector}')).map(el => {
				if (el.href) return el.href
				return el.getAttribute('href') || ''
			}).filter(href => href)
		`)
	}

	async extractText(selector: string): Promise<string[]> {
		return await this.eval<string[]>(`
			Array.from(document.querySelectorAll('${selector}')).map(el => el.textContent?.trim() || '')
		`)
	}

	async extractAttribute(selector: string, attr: string): Promise<string[]> {
		return await this.eval<string[]>(`
			Array.from(document.querySelectorAll('${selector}')).map(el => el.getAttribute('${attr}') || '')
		`)
	}

	close(): void {
		if (this.webview) {
			this.webview.destroy()
			this.webview = null
		}
	}

	destroy(): void {
		this.close()
	}
}

let globalScraper: WebviewScraper | null = null

export async function getPageWithWebview(url: string): Promise<string> {
	if (!globalScraper) {
		globalScraper = new WebviewScraper()
		await globalScraper.init()
	}

	const html = await globalScraper.getPageContent(url)
	return html
}

export async function closeWebview(): Promise<void> {
	if (globalScraper) {
		globalScraper.close()
		globalScraper = null
	}
}
