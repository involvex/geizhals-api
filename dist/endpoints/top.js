import { getSite, loadCheerio, parseText, parsePrice, parseUrl, getParam, baseUrl, sleep, buildUrl, cheerio, } from '../utils/index.js';
import { CATEGORIES } from '../types/index.js';
export async function getTop10() {
    const url = `${baseUrl}?deals=1`;
    const html = await getSite(url);
    const $ = loadCheerio(html);
    const items = [];
    $('.galleryview__item')
        .slice(0, 10)
        .each((_, elem) => {
        const $elem = $(elem);
        const nameLink = $elem.find('.galleryview__name-link');
        const img = $elem.find('.galleryview__image img');
        const priceEl = $elem.find('[class*="price"]');
        const name = nameLink.text().trim() || 'Unknown';
        const link = nameLink.attr('href') || '';
        const fullLink = link.startsWith('http')
            ? link
            : new URL(link, baseUrl).href;
        const imgUrl = img.attr('src') || '';
        const rawPrice = priceEl.text();
        const priceMatch = rawPrice.match(/(\d+(?:[.,]\d+)?)/);
        const priceStr = priceMatch ? (priceMatch[1] ?? '') : '';
        items.push({
            name: parseText(name),
            link: fullLink,
            img: imgUrl,
            price: parsePrice(priceStr),
            change: 0,
            category: '',
            offers: 0,
            availability: '',
            discount: '0%',
            ratings: 0,
            stars: 0,
        });
    });
    await sleep();
    return items;
}
export async function getTopInCategory(categoryParam, options = {}) {
    const params = {
        [CATEGORIES.page]: categoryParam,
    };
    if (options.minPrice) {
        params.bpmin = options.minPrice;
    }
    if (options.maxPrice) {
        params.bqmax = options.maxPrice;
    }
    if (options.availability) {
        params.v = options.availability === 'inStock' ? 'l' : 'k';
    }
    if (options.filters) {
        for (const [key, value] of Object.entries(options.filters)) {
            params[key] = value;
        }
    }
    const url = buildUrl(baseUrl, params);
    const debug = process.env.DEBUG === 'true';
    if (debug) {
        console.log('URL:', url);
    }
    const html = await getSite(url);
    const $ = loadCheerio(html);
    if (debug) {
        console.log('HTML length:', html.length);
        console.log('Page title:', $('title').text());
        console.log('Gallery items:', $('.galleryview__item').length);
        console.log('Listview items:', $('.listview__item').length);
        console.log('Product items:', $('[class*="product"]').length);
    }
    return extractTopItemsFromDealsPage($, categoryParam);
}
function extractTopItemsFromDealsPage($, categoryParam) {
    const items = [];
    $('.galleryview__item, .listview__item')
        .slice(0, 10)
        .each((_, elem) => {
        const $elem = $(elem);
        const nameLink = $elem.find('.galleryview__name-link, .listview__name-link');
        const img = $elem.find('.galleryview__image img, .listview__image img');
        const priceEl = $elem.find('[class*="price"]');
        const name = nameLink.text().trim() || 'Unknown';
        const link = nameLink.attr('href') || '';
        const fullLink = link.startsWith('http')
            ? link
            : new URL(link, baseUrl).href;
        const imgUrl = img.attr('src') || '';
        const rawPrice = priceEl.text();
        const priceMatch = rawPrice.match(/(\d+(?:[.,]\d+)?)/);
        const priceStr = priceMatch ? (priceMatch[1] ?? '') : '';
        items.push({
            name: parseText(name),
            link: fullLink,
            img: imgUrl,
            price: parsePrice(priceStr),
            change: 0,
            category: categoryParam || '',
            offers: 0,
            availability: '',
            discount: '0%',
            ratings: 0,
            stars: 0,
        });
    });
    return items;
}
export async function getTopInSubCategory(subCategoryParam, options = {}) {
    const params = {
        [CATEGORIES.final]: subCategoryParam,
    };
    if (options.minPrice) {
        params.bpmin = options.minPrice;
    }
    if (options.maxPrice) {
        params.bqmax = options.maxPrice;
    }
    if (options.availability) {
        params.v = options.availability === 'inStock' ? 'l' : 'k';
    }
    if (options.filters) {
        for (const [key, value] of Object.entries(options.filters)) {
            params[key] = value;
        }
    }
    const url = buildUrl(baseUrl, params);
    const html = await getSite(url);
    const $ = loadCheerio(html);
    return extractTopItems($);
}
function extractTopItems($, categoryParam) {
    const items = [];
    $('.box10')
        .first()
        .find('.t10 > .t10i')
        .each((_, elem) => {
        const $elem = $(elem);
        const nameLink = $elem.find('.t10a > .flex > .line-clamp > a');
        const img = $elem.find('.t10img > a > img');
        const priceEl = $elem.find('.t10p > strong > .gh_price');
        const changeEl = $elem.find('.t10ic');
        const categoryLink = $elem.find('.link-secondary');
        let change = 0;
        if (changeEl.hasClass('t10ic--up')) {
            change = 1;
        }
        else if (changeEl.hasClass('t10ic--down')) {
            change = -1;
        }
        const categoryHref = categoryLink.attr('href');
        const category = categoryHref
            ? getParam(parseUrl(categoryHref), CATEGORIES.page) ||
                categoryParam ||
                ''
            : categoryParam || '';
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
        });
    });
    return items;
}
export async function getTopInCategoryWithFilter(categoryParam, filters) {
    return getTopInCategory(categoryParam, { filters });
}
export async function getTopInSubCategoryWithFilter(subCategoryParam, filters) {
    return getTopInSubCategory(subCategoryParam, { filters });
}
export async function getTopInCategoryAndSubCategory(categoryParam, subCategoryParam, options = {}) {
    const params = {
        [CATEGORIES.page]: categoryParam,
        [CATEGORIES.final]: subCategoryParam,
    };
    if (options.minPrice) {
        params.bpmin = options.minPrice;
    }
    if (options.maxPrice) {
        params.bqmax = options.maxPrice;
    }
    if (options.availability) {
        params.v = options.availability === 'inStock' ? 'l' : 'k';
    }
    if (options.filters) {
        for (const [key, value] of Object.entries(options.filters)) {
            params[key] = value;
        }
    }
    const url = buildUrl(baseUrl, params);
    const html = await getSite(url);
    const $ = loadCheerio(html);
    return extractTopItems($);
}
