import {
	getSite,
	loadCheerio,
	parseText,
	parsePrice,
	parseUrl,
	getParam,
	baseUrl,
	sleep,
	buildUrl,
	cheerio,
} from '../utils/index.js'
import type {TopItem, SearchOptions} from '../types/index.js'
import {CATEGORIES} from '../types/index.js'

export async function getTop10(): Promise<TopItem[]> {
	const url = baseUrl
	const html = await getSite(url)
	const $ = loadCheerio(html)

	const items: TopItem[] = []

	$('.box10')
		.first()
		.find('.t10 > .t10i')
		.each((_, elem) => {
			const $elem = $(elem)
			const nameLink = $elem.find('.t10a > .flex > .line-clamp > a')
			const img = $elem.find('.t10img > a > img')
			const priceEl = $elem.find('.t10p > strong > .gh_price')
			const changeEl = $elem.find('.t10ic')
			const categoryLink = $elem.find('.link-secondary')

			let change = 0
			if (changeEl.hasClass('t10ic--up')) {
				change = 1
			} else if (changeEl.hasClass('t10ic--down')) {
				change = -1
			}

			const categoryHref = categoryLink.attr('href')
			const category = categoryHref
				? getParam(parseUrl(categoryHref), CATEGORIES.page) || ''
				: ''

			items.push({
				name: parseText(nameLink.text()),
				link: parseUrl(nameLink.attr('href') || ''),
				img: parseUrl(img.attr('src') || ''),
				price: parsePrice(priceEl.text()),
				change,
				category,
				offers: 0,
				availability: '',
				discount: '0%',
				ratings: 0,
				stars: 0,
			})
		})

	await sleep()
	return items
}

export async function getTopInCategory(
	categoryParam: string,
	options: SearchOptions = {},
): Promise<TopItem[]> {
	const params: Record<string, string | number | undefined | null> = {
		[CATEGORIES.page]: categoryParam,
	}

	if (options.minPrice) {
		params.bpmin = options.minPrice
	}
	if (options.maxPrice) {
		params.bqmax = options.maxPrice
	}
	if (options.availability) {
		params.v = options.availability === 'inStock' ? 'l' : 'k'
	}
	if (options.filters) {
		for (const [key, value] of Object.entries(options.filters)) {
			params[key] = value
		}
	}

	const url = buildUrl(baseUrl, params)
	const html = await getSite(url)
	const $ = loadCheerio(html)

	return extractTopItems($, categoryParam)
}

export async function getTopInSubCategory(
	subCategoryParam: string,
	options: SearchOptions = {},
): Promise<TopItem[]> {
	const params: Record<string, string | number | undefined | null> = {
		[CATEGORIES.final]: subCategoryParam,
	}

	if (options.minPrice) {
		params.bpmin = options.minPrice
	}
	if (options.maxPrice) {
		params.bqmax = options.maxPrice
	}
	if (options.availability) {
		params.v = options.availability === 'inStock' ? 'l' : 'k'
	}
	if (options.filters) {
		for (const [key, value] of Object.entries(options.filters)) {
			params[key] = value
		}
	}

	const url = buildUrl(baseUrl, params)
	const html = await getSite(url)
	const $ = loadCheerio(html)

	return extractTopItems($)
}

function extractTopItems(
	$: cheerio.CheerioAPI,
	categoryParam?: string,
): TopItem[] {
	const items: TopItem[] = []

	$('.box10')
		.first()
		.find('.t10 > .t10i')
		.each((_, elem) => {
			const $elem = $(elem)
			const nameLink = $elem.find('.t10a > .flex > .line-clamp > a')
			const img = $elem.find('.t10img > a > img')
			const priceEl = $elem.find('.t10p > strong > .gh_price')
			const changeEl = $elem.find('.t10ic')
			const categoryLink = $elem.find('.link-secondary')

			let change = 0
			if (changeEl.hasClass('t10ic--up')) {
				change = 1
			} else if (changeEl.hasClass('t10ic--down')) {
				change = -1
			}

			const categoryHref = categoryLink.attr('href')
			const category = categoryHref
				? getParam(parseUrl(categoryHref), CATEGORIES.page) ||
					categoryParam ||
					''
				: categoryParam || ''

			items.push({
				name: parseText(nameLink.text()),
				link: parseUrl(nameLink.attr('href') || ''),
				img: parseUrl(img.attr('src') || ''),
				price: parsePrice(priceEl.text()),
				change,
				category,
				offers: 0,
				availability: '',
				discount: '0%',
				ratings: 0,
				stars: 0,
			})
		})

	return items
}

export async function getTopInCategoryWithFilter(
	categoryParam: string,
	filters: Record<string, string>,
): Promise<TopItem[]> {
	return getTopInCategory(categoryParam, {filters})
}

export async function getTopInSubCategoryWithFilter(
	subCategoryParam: string,
	filters: Record<string, string>,
): Promise<TopItem[]> {
	return getTopInSubCategory(subCategoryParam, {filters})
}

export async function getTopInCategoryAndSubCategory(
	categoryParam: string,
	subCategoryParam: string,
	options: SearchOptions = {},
): Promise<TopItem[]> {
	const params: Record<string, string | number | undefined | null> = {
		[CATEGORIES.page]: categoryParam,
		[CATEGORIES.final]: subCategoryParam,
	}

	if (options.minPrice) {
		params.bpmin = options.minPrice
	}
	if (options.maxPrice) {
		params.bqmax = options.maxPrice
	}
	if (options.availability) {
		params.v = options.availability === 'inStock' ? 'l' : 'k'
	}
	if (options.filters) {
		for (const [key, value] of Object.entries(options.filters)) {
			params[key] = value
		}
	}

	const url = buildUrl(baseUrl, params)
	const html = await getSite(url)
	const $ = loadCheerio(html)

	return extractTopItems($)
}
