import puppeteer, {Browser, Page} from 'puppeteer'
import {BASE_URL} from '../types/index.js'
import * as cheerio from 'cheerio'
import axios from 'axios'

let browser: Browser | null = null

async function getBrowser(): Promise<Browser> {
	if (!browser) {
		browser = await puppeteer.launch({
			headless: true,
			args: [
				'--no-sandbox',
				'--disable-setuid-sandbox',
				'--disable-dev-shm-usage',
				'--disable-blink-features=AutomationControlled',
			],
		})
	}
	return browser
}

export async function closeBrowser(): Promise<void> {
	if (browser) {
		await browser.close()
		browser = null
	}
}

export function getParam(url: string | URL, param: string): string | null {
	const urlObj = typeof url === 'string' ? new URL(url) : url
	return urlObj.searchParams.get(param) ?? null
}

export async function getSite(url: string): Promise<string> {
	try {
		const response = await axios.get(url, {
			headers: {
				'User-Agent':
					'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
				Accept:
					'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
				'Accept-Language': 'en-US,en;q=0.9,de;q=0.8',
				'Accept-Encoding': 'gzip, deflate, br',
				DNT: '1',
				Connection: 'keep-alive',
				'Upgrade-Insecure-Requests': '1',
				'Sec-Fetch-Dest': 'document',
				'Sec-Fetch-Mode': 'navigate',
				'Sec-Fetch-Site': 'none',
				'Sec-Fetch-User': '?1',
				'Cache-Control': 'max-age=0',
			},
			validateStatus: status => status < 500,
		})
		return response.data
	} catch (error) {
		if (axios.isAxiosError(error)) {
			if (
				error.response?.status === 403 ||
				error.response?.status === 503 ||
				error.response?.status === 404
			) {
				const html = error.response.data as string
				if (
					html.includes('cf-chl') ||
					html.includes('challenge') ||
					html.includes('Sichere Verbindung') ||
					html.includes('Cloudflare')
				) {
					console.warn(
						'Cloudflare protection detected, falling back to Puppeteer...',
					)
					return getSiteWithPuppeteer(url)
				}
			}
			throw new Error(
				`Request failed: ${error.response?.status} ${error.response?.statusText}`,
			)
		}
		throw error
	}
}

async function getSiteWithPuppeteer(url: string): Promise<string> {
	const browser = await getBrowser()
	const page = await browser.newPage()
	await page.setUserAgent(
		'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
	)
	await page.setExtraHTTPHeaders({
		'Accept-Language': 'en-US,en;q=0.9,de;q=0.8',
	})
	await page.goto(url, {waitUntil: 'networkidle0', timeout: 30000})
	const content = await page.content()
	await page.close()
	return content
}

export function parseText(text: string): string {
	return (text || '')
		.toLowerCase()
		.trim()
		.replaceAll(' ', '-')
		.replaceAll('/', '')
}

export function parsePrice(price: string): number {
	const cleaned = (price || '')
		.trim()
		.replace(/[^\d,]/g, '')
		.replace(',', '.')
	const value = parseFloat(cleaned)
	return isNaN(value) ? 0 : value
}

export function formatPrice(price: number): string {
	return new Intl.NumberFormat('de-DE', {
		style: 'currency',
		currency: 'EUR',
	}).format(price)
}

export function parseUrl(url: string): string {
	if (url.includes('http')) {
		return new URL(url).href
	}
	return new URL(url, BASE_URL).href
}

export function buildUrl(
	base: string,
	params: Record<string, string | number | undefined | null>,
): string {
	const url = new URL(base)
	for (const [key, value] of Object.entries(params)) {
		if (value !== undefined && value !== null && value !== '') {
			url.searchParams.set(key, String(value))
		}
	}
	return url.href
}

export function sleep(minMs = 10000, maxMs = 30000): Promise<void> {
	const delay = Math.floor(Math.random() * (maxMs - minMs) + minMs)
	return new Promise(resolve => setTimeout(resolve, delay))
}

export function getDirectories(path: string): string[] {
	const fs = require('fs') as typeof import('fs')
	return fs
		.readdirSync(path, {withFileTypes: true})
		.filter(dirent => dirent.isDirectory())
		.map(dirent => dirent.name)
}

export function loadConfig(): Record<string, unknown> {
	const fs = require('fs') as typeof import('fs')
	const configPath = new URL('../config/global.json', import.meta.url)
	return JSON.parse(fs.readFileSync(configPath, 'utf-8'))
}

export function loadCheerio(html: string): cheerio.CheerioAPI {
	return cheerio.load(html)
}

export {cheerio}
export {BASE_URL as baseUrl}
