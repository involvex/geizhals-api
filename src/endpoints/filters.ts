import {
	getSite,
	loadCheerio,
	parseText,
	getParam,
	baseUrl,
	sleep,
	buildUrl,
} from '../utils/index.js'
import {CATEGORIES, IDENTIFIERS} from '../types/index.js'
import type {FilterCategory} from '../types/index.js'

export async function getFilters(url: string): Promise<FilterCategory> {
	const html = await getSite(url)
	const $ = loadCheerio(html)

	const filters: FilterCategory = {}

	$('.xf_tr')
		.not('.xf_tr_collapse_controls')
		.each((_, elem) => {
			const $elem = $(elem)
			const categoryName = parseText(
				$elem.children('.xf_th').text().replaceAll(':', '').trim(),
			)

			const values: Record<string, string | number> = {
				amount: 0,
			}

			$elem.find('.xf_td > a').each((_, link) => {
				const $link = $(link)
				const valueName = parseText($link.children('.xf_v').text())
				const href = $link.attr('href')
				const paramValue = href ? getParam(href, IDENTIFIERS.filter) : null
				const valueParam = paramValue ?? ''
				const countText = $link.children('.xf_n').text()
				const countMatch = countText.match(/\((\d+)\)/)
				const countStr = countMatch?.[1]
				const count = countStr ? parseInt(countStr, 10) : 0

				values[valueName] = valueParam
				;(values.amount as number) = (values.amount as number) + count
			})

			filters[categoryName] = values
		})

	await sleep()
	return filters
}

export async function getFiltersForCategory(
	categoryParam: string,
): Promise<FilterCategory> {
	const url = `${baseUrl}?${CATEGORIES.page}=${categoryParam}`
	return getFilters(url)
}

export async function getFiltersForSubCategory(
	subCategoryParam: string,
): Promise<FilterCategory> {
	const url = `${baseUrl}?${CATEGORIES.final}=${subCategoryParam}`
	return getFilters(url)
}

export async function getFiltersForCategoryAndSubCategory(
	categoryParam: string,
	subCategoryParam: string,
): Promise<FilterCategory> {
	const url = buildUrl(baseUrl, {
		[CATEGORIES.page]: categoryParam,
		[CATEGORIES.final]: subCategoryParam,
	})
	return getFilters(url)
}

export function buildFilterParams(
	filters: Record<string, string>,
): Record<string, string> {
	const params: Record<string, string> = {}

	for (const [key, value] of Object.entries(filters)) {
		if (key.startsWith('xf_')) {
			params[`${IDENTIFIERS.filter}`] = value
		} else {
			params[key] = value
		}
	}

	if (Object.keys(filters).some(k => k.startsWith('xf_'))) {
		const xfValues = Object.entries(filters)
			.filter(([key]) => key.startsWith('xf_'))
			.map(([, value]) => value)
			.join(',')
		if (xfValues) {
			params[IDENTIFIERS.filter] = xfValues
		}
	}

	return params
}
