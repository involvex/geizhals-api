import { getItem } from '../endpoints/item.js';
export async function compareItems(itemUrls) {
    const items = [];
    for (const url of itemUrls) {
        try {
            const item = await getItem(url);
            items.push(item);
        }
        catch (error) {
            console.error(`Failed to fetch item: ${url}`, error);
        }
    }
    const prices = items.map(i => i.price).filter(p => p > 0);
    const ratings = items.map(i => i.ratings).filter(r => r > 0);
    const comparison = {
        items,
        comparison: {
            Name: items.map(i => i.name),
            Price: items.map(i => i.price || null),
            Offers: items.map(i => i.offers || null),
            Availability: items.map(i => i.availability || null),
            Rating: items.map(i => i.ratings || null),
            Stars: items.map(i => i.stars || null),
        },
        lowestPrice: prices.length > 0 ? Math.min(...prices) : null,
        highestPrice: prices.length > 0 ? Math.max(...prices) : null,
        bestRating: ratings.length > 0 ? Math.max(...ratings) : null,
    };
    return comparison;
}
export function formatComparisonTable(result) {
    const items = result.items;
    if (items.length === 0) {
        return 'No items to compare';
    }
    const lines = [];
    const separator = '|'.padEnd(6) + '|'.padEnd(40) + '|'.padEnd(12).repeat(items.length) + '|';
    lines.push(separator);
    const headers = ['Price', 'Offers', 'Rating', 'Stars', 'Availability'].map(h => h.padEnd(12));
    const headerLine = '|     | ' +
        items.map((_, i) => headers[i] || `Item ${i + 1}`.padEnd(12)).join('|') +
        '|';
    lines.push(headerLine);
    lines.push(separator);
    lines.push('| Price  | ' +
        items.map(i => String(i.price || 'N/A').padEnd(12)).join('|') +
        '|');
    lines.push('| Offers | ' +
        items.map(i => String(i.offers || 'N/A').padEnd(12)).join('|') +
        '|');
    lines.push('| Rating | ' +
        items.map(i => String(i.ratings || 'N/A').padEnd(12)).join('|') +
        '|');
    lines.push('| Stars  | ' +
        items.map(i => String(i.stars || 'N/A').padEnd(12)).join('|') +
        '|');
    if (result.lowestPrice !== null) {
        lines.push('');
        lines.push(`Lowest Price: €${result.lowestPrice.toFixed(2)}`);
    }
    if (result.highestPrice !== null) {
        lines.push(`Highest Price: €${result.highestPrice.toFixed(2)}`);
    }
    if (result.bestRating !== null) {
        lines.push(`Best Rating: ${result.bestRating} reviews`);
    }
    return lines.join('\n');
}
export function formatComparisonJson(result) {
    return JSON.stringify(result, null, 2);
}
export function formatComparisonCsv(result) {
    const items = result.items;
    if (items.length === 0) {
        return '';
    }
    const lines = [];
    lines.push('Name,Price,Offers,Rating,Stars,Availability');
    for (const item of items) {
        const row = [
            `"${item.name.replace(/"/g, '""')}"`,
            item.price.toString(),
            item.offers.toString(),
            item.ratings.toString(),
            item.stars.toString(),
            `"${item.availability.replace(/"/g, '""')}"`,
        ].join(',');
        lines.push(row);
    }
    return lines.join('\n');
}
