import {BASE_URL} from '../types/index.js'
import * as cheerio from 'cheerio'
import axios from 'axios'
export function getParam(url, param) {
	const urlObj = typeof url === 'string' ? new URL(url) : url
	return urlObj.searchParams.get(param) ?? null
}
export async function getSite(url) {
	const response = await axios.get(url, {
		headers: {
			'User-Agent':
				'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
		},
	})
	return response.data
}
export function parseText(text) {
	return text.toLowerCase().trim().replaceAll(' ', '-').replaceAll('/', '')
}
export function parsePrice(price) {
	const clean = price.trim().replace(',', '.').split(' ')
	if (clean.length >= 2) {
		const value = parseFloat(
			clean[0]?.replace(/[^\d.,]/g, '').replace(',', '.') ?? '0',
		)
		const multiplier = clean[1] === '€' ? 1 : 1000
		return value * multiplier
	}
	return parseFloat(price.replace(/[^\d.,]/g, '').replace(',', '.')) || 0
}
export function formatPrice(price) {
	return new Intl.NumberFormat('de-DE', {
		style: 'currency',
		currency: 'EUR',
	}).format(price)
}
export function parseUrl(url) {
	if (url.includes('http')) {
		return new URL(url).href
	}
	return new URL(url, BASE_URL).href
}
export function buildUrl(base, params) {
	const url = new URL(base)
	for (const [key, value] of Object.entries(params)) {
		if (value !== undefined && value !== null && value !== '') {
			url.searchParams.set(key, String(value))
		}
	}
	return url.href
}
export function sleep(minMs = 10000, maxMs = 30000) {
	const delay = Math.floor(Math.random() * (maxMs - minMs) + minMs)
	return new Promise(resolve => setTimeout(resolve, delay))
}
export function getDirectories(path) {
	const fs = require('fs')
	return fs
		.readdirSync(path, {withFileTypes: true})
		.filter(dirent => dirent.isDirectory())
		.map(dirent => dirent.name)
}
export function loadConfig() {
	const fs = require('fs')
	const configPath = new URL('../config/global.json', import.meta.url)
	return JSON.parse(fs.readFileSync(configPath, 'utf-8'))
}
export function loadCheerio(html) {
	return cheerio.load(html)
}
export {cheerio}
export {BASE_URL as baseUrl}
