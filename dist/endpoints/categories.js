import {
	getSite,
	loadCheerio,
	parseText,
	getParam,
	baseUrl,
	sleep,
} from '../utils/index.js'
export async function getTopCategories() {
	const html = await getSite(baseUrl)
	const $ = loadCheerio(html)
	const categories = {}
	$('.mkat > a').each((_, elem) => {
		const $elem = $(elem)
		const href = $elem.attr('href')
		const servicesParam = href ? getParam(href, 'services') : null
		if (servicesParam === null) {
			const name = parseText($elem.attr('title') || '')
			const srcset = $elem.find('picture > source').attr('srcset')
			let img = ''
			if (srcset) {
				const parts = srcset.split(' ')
				if (parts.length >= 2) {
					img = new URL('https:' + parts[2]).toString()
				}
			}
			categories[name] = {
				name,
				param: href ? getParam(href, 'm') : null,
				img,
			}
		}
	})
	await sleep()
	return categories
}
export async function getSubCategories(categoryParam) {
	const url = `${baseUrl}?m=${categoryParam}`
	const html = await getSite(url)
	const $ = loadCheerio(html)
	const subCategories = {}
	$('.mocat-item').each((_, elem) => {
		const $elem = $(elem)
		const link = $elem.find('.mocat-item__link')
		const href = link.attr('href')
		const name = parseText(link.text())
		if (href) {
			const srcset = $elem
				.find('.mocat-item__body > .mocat-item__image > picture > source')
				.attr('srcset')
			let img = ''
			if (srcset) {
				const parts = srcset.split(' ')
				if (parts.length >= 2) {
					img = new URL('https:' + parts[2]).toString()
				}
			}
			subCategories[name] = {
				name,
				param: getParam(href, 'o'),
				img,
			}
		}
	})
	await sleep()
	return subCategories
}
export async function getCategoryByName(name) {
	const categories = await getTopCategories()
	const key = parseText(name)
	return categories[key] || null
}
export async function getSubCategoryByName(categoryParam, subName) {
	const subCategories = await getSubCategories(categoryParam)
	const key = parseText(subName)
	return subCategories[key] || null
}
export {getSubCategories as getFinalCategories}
