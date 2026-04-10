import {BASE_URL} from '../types/index.js'
import * as cheerio from 'cheerio'
export declare function getParam(
	url: string | URL,
	param: string,
): string | null
export declare function getSite(url: string): Promise<string>
export declare function parseText(text: string): string
export declare function parsePrice(price: string): number
export declare function formatPrice(price: number): string
export declare function parseUrl(url: string): string
export declare function buildUrl(
	base: string,
	params: Record<string, string | number | undefined | null>,
): string
export declare function sleep(minMs?: number, maxMs?: number): Promise<void>
export declare function getDirectories(path: string): string[]
export declare function loadConfig(): Record<string, unknown>
export declare function loadCheerio(html: string): cheerio.CheerioAPI
export {cheerio}
export {BASE_URL as baseUrl}
