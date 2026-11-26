import { getSite, loadCheerio, parsePrice, parseUrl, baseUrl, sleep, } from '../utils/index.js';
export async function getItem(url) {
    const html = await getSite(url);
    const $ = loadCheerio(html);
    const item = {
        name: $('.variant__header__headline').text().trim(),
        link: url,
        price: 0,
        offers: 0,
        availability: '',
        discount: '0%',
        ratings: 0,
        stars: 0,
    };
    const specs = {};
    $('.variant__header__specs-grid > .variant__header__specs-grid__item').each((_, elem) => {
        const $elem = $(elem);
        const text = $elem.text().trim();
        const parts = text.split('\n\n');
        const key = parts[0];
        const value = parts[1];
        if (key && value) {
            specs[key] = value;
        }
    });
    item.specs = specs;
    const imgs = [];
    $('.slide_videodummy').each((_, elem) => {
        const src = $(elem).find('img').attr('src');
        if (src) {
            imgs.push(src);
        }
    });
    item.images = imgs;
    const sellers = [];
    $('.offer').each((_, elem) => {
        const $elem = $(elem);
        const seller = {
            name: $elem
                .find('.offer__merchant > .gh_offerlist__offerurl > .merchant__logo-caption')
                .text()
                .trim(),
            price: parsePrice($elem.find('.gh_price').text()),
            lastChecked: $elem
                .find('.offer__details > .offer__disclaimer > b > time')
                .text(),
            link: parseUrl($elem.find('.offer_bt').attr('href') || ''),
            availability: $elem.find('.offer__delivery').text().trim(),
            rating: {
                stars: 0,
                ratings: 0,
                link: '',
            },
            payment: [],
        };
        const payment = [];
        $elem.find('.offer__payment-icon').each((_, icon) => {
            const title = $(icon).attr('title');
            if (title) {
                payment.push(title);
            }
        });
        seller.payment = payment;
        const starsText = $elem
            .find('.offer__merchant-rating > .gh_stars__rating > .no--underscore')
            .text()
            .trim();
        const ratingsText = $elem
            .find('.offer__merchant-rating > .gh_stars__rating > .rating_amount')
            .text()
            .trim();
        const stars = parseFloat(starsText);
        const ratings = parseInt(ratingsText.replace(/\D/g, '') || '0');
        seller.rating = {
            stars: Number.isNaN(stars) ? 0 : stars,
            ratings: Number.isNaN(ratings) ? 0 : ratings,
            link: parseUrl($elem
                .find('.offer__merchant-rating > .gh_stars__rating')
                .attr('href') || ''),
        };
        sellers.push(seller);
    });
    item.sellers = sellers;
    const firstSeller = sellers[0];
    if (firstSeller) {
        item.price = firstSeller.price;
        item.offers = sellers.length;
        item.availability = firstSeller.availability;
    }
    await sleep();
    return item;
}
export async function getItemById(productId) {
    const url = `${baseUrl}?a=${productId}`;
    return getItem(url);
}
export function extractItemId(url) {
    const urlObj = new URL(url);
    const aParam = urlObj.searchParams.get('a');
    if (aParam) {
        return aParam;
    }
    const match = url.match(/-(a\d+)\.html$/);
    return match ? (match[1] ?? null) : null;
}
