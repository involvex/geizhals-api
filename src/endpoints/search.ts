import {
	getSite,
	loadCheerio,
	parsePrice,
	parseUrl,
	baseUrl,
	sleep,
	buildUrl,
} from '../utils/index.js'
import type {Item, SearchOptions} from '../types/index.js'

export async function searchItems(
	query: string,
	options: SearchOptions = {},
): Promise<Item[]> {
	const params: Record<string, string | number | undefined | null> = {
		asuch: query,
	}

	if (options.minPrice) {
		params.bpmin = options.minPrice
	}
	if (options.maxPrice) {
		params.bqmax = options.maxPrice
	}
	if (options.availability === 'inStock') {
		params.v = 'l'
	} else if (options.availability === 'shortTerm') {
		params.v = 'k'
	}
	if (options.shipping === 'priceIncludeShipping') {
		params.t = 'v'
	} else if (options.shipping === 'pickup') {
		params.t = 'a'
	}
	if (options.country) {
		params.hloc = options.country
	}
	if (options.includeDescription) {
		params.asd = 'on'
	}
	if (options.localOffers?.postalCode) {
		params.plz = options.localOffers.postalCode
		if (options.localOffers.radius) {
			params.dist = options.localOffers.radius
		}
	}
	if (options.filters) {
		for (const [key, value] of Object.entries(options.filters)) {
			params[key] = value
		}
	}

	const url = buildUrl(baseUrl, params)
	const html = await getSite(url)
	const $ = loadCheerio(html)

	const items: Item[] = []

	$('.listview__item').each((_, elem) => {
		const $elem = $(elem)
		const nameLink = $elem.find('.listview__name-link')
		const priceText = $elem.find('.price').text().trim()
		const offerCount = $elem.find('.listview__offercount-link').text()
		const availabilityEl = $elem.find('.listview__availability')
		const discountBadge = $elem.find('.discount-badge')
		const ratingText = $elem.find('.listview__rating-text').text()
		const starsValue = $elem.find('.stars-value').text()
		const image = $elem.find('.listview__image')

		const item: Item = {
			name: nameLink.text().trim(),
			link: parseUrl(nameLink.attr('href') || ''),
			icon: image.attr('src') || undefined,
			price: parsePrice(priceText),
			offers: parseInt(offerCount) || 0,
			availability: availabilityEl.attr('aria-label')?.trim() || '',
			discount: discountBadge.text().trim()
				? discountBadge.text().trim().substring(1)
				: '0%',
			ratings: ratingText ? parseInt(ratingText.trim().substring(2)) || 0 : 0,
			stars: starsValue ? parseFloat(starsValue) : 0,
		}

		items.push(item)
	})

	await sleep()
	return items
}

export async function searchCategories(
	query: string,
): Promise<{name: string; link: string}[]> {
	const url = `${baseUrl}?asuch=${encodeURIComponent(query)}`
	const html = await getSite(url)
	const $ = loadCheerio(html)

	const results: {name: string; link: string}[] = []

	$('.mkat > a').each((_, elem) => {
		const $elem = $(elem)
		const title = $elem.attr('title')
		const href = $elem.attr('href')

		if (title && href) {
			results.push({
				name: title.trim(),
				link: parseUrl(href),
			})
		}
	})

	await sleep()
	return results
}
