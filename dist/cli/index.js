import { setPriceAlarm, setPriceAlarmForCategory, setPriceAlarmForSubCategory, setPriceAlarmForCategoryWithFilter, setPriceAlarmForSubCategoryWithFilter, setPriceAlarmForCategoryAndSubCategory, getActiveAlarms, removeAlarm, clearAllAlarms, } from '../alarms/index.js';
import { getTop10, getTopInCategory, getTopInSubCategory, getTopInCategoryWithFilter, getTopInSubCategoryWithFilter, getTopInCategoryAndSubCategory, } from '../endpoints/top.js';
import { getFiltersForCategory, getFiltersForSubCategory, getFiltersForCategoryAndSubCategory, } from '../endpoints/filters.js';
import { compareItems, formatComparisonTable, formatComparisonJson, formatComparisonCsv, } from '../compare/index.js';
import { getTopCategories, getSubCategories } from '../endpoints/categories.js';
import { searchItems, searchCategories } from '../endpoints/search.js';
import { getItem } from '../endpoints/item.js';
import { Command } from 'commander';
const program = new Command();
program
    .name('geizhals')
    .description('CLI for fetching data from geizhals.de')
    .version('1.0.0');
async function output(data, format) {
    switch (format) {
        case 'json':
            console.log(JSON.stringify(data, null, 2));
            break;
        case 'csv':
            console.log(JSON.stringify(data));
            break;
        case 'table':
            console.log(JSON.stringify(data, null, 2));
            break;
        default:
            console.log(data);
    }
}
program
    .command('top')
    .description('Get top 10 items')
    .option('-c, --category <category>', 'Category parameter (m)')
    .option('-s, --subcategory <subcategory>', 'SubCategory parameter (o)')
    .option('-f, --filter <filters...>', 'Filters as key=value pairs')
    .option('-o, --output <format>', 'Output format (json, csv, table)', 'json')
    .action(async (opts) => {
    let result;
    if (opts.category && opts.subcategory) {
        const filters = {};
        opts.filter?.forEach((f) => {
            const [k, v] = f.split('=');
            if (k && v)
                filters[k] = v;
        });
        result = await getTopInCategoryAndSubCategory(opts.category, opts.subcategory, { filters });
    }
    else if (opts.category) {
        const filters = {};
        opts.filter?.forEach((f) => {
            const [k, v] = f.split('=');
            if (k && v)
                filters[k] = v;
        });
        if (opts.filter) {
            result = await getTopInCategoryWithFilter(opts.category, filters);
        }
        else {
            result = await getTopInCategory(opts.category);
        }
    }
    else if (opts.subcategory) {
        const filters = {};
        opts.filter?.forEach((f) => {
            const [k, v] = f.split('=');
            if (k && v)
                filters[k] = v;
        });
        if (opts.filter) {
            result = await getTopInSubCategoryWithFilter(opts.subcategory, filters);
        }
        else {
            result = await getTopInSubCategory(opts.subcategory);
        }
    }
    else {
        result = await getTop10();
    }
    await output(result, opts.output);
});
program
    .command('search')
    .description('Search for items')
    .argument('<query>', 'Search query')
    .option('-o, --output <format>', 'Output format (json, csv, table)', 'json')
    .action(async (query, opts) => {
    const result = await searchItems(query);
    await output(result, opts.output);
});
program
    .command('categories')
    .description('List top categories')
    .option('-o, --output <format>', 'Output format (json, csv, table)', 'json')
    .action(async (opts) => {
    const result = await getTopCategories();
    await output(result, opts.output);
});
program
    .command('subcategories')
    .description('List subcategories for a category')
    .argument('<category>', 'Category parameter (m)')
    .option('-o, --output <format>', 'Output format (json, csv, table)', 'json')
    .action(async (category, opts) => {
    const result = await getSubCategories(category);
    await output(result, opts.output);
});
program
    .command('item')
    .description('Get item details')
    .argument('<url>', 'Item URL or ID')
    .option('-o, --output <format>', 'Output format (json, csv, table)', 'json')
    .action(async (url, opts) => {
    const result = await getItem(url);
    await output(result, opts.output);
});
program
    .command('filters')
    .description('Get filters for category or subcategory')
    .argument('<param>', 'Category (cat) or SubCategory (o) parameter')
    .option('-t, --type <type>', 'Type: category or subcategory', 'category')
    .option('-o, --output <format>', 'Output format (json, csv, table)', 'json')
    .action(async (param, opts) => {
    let result;
    if (opts.type === 'subcategory') {
        result = await getFiltersForSubCategory(param);
    }
    else {
        result = await getFiltersForCategory(param);
    }
    await output(result, opts.output);
});
const alarm = program.command('alarm').description('Price alarm commands');
alarm
    .command('set')
    .description('Set a price alarm')
    .argument('<target>', 'Target: item URL, category:m, subcategory:o, or category:subcategory:filters')
    .argument('<price>', 'Target price')
    .action((target, price) => {
    const targetPrice = parseFloat(price);
    if (target.startsWith('http')) {
        const alarm = setPriceAlarm(target, targetPrice);
        console.log(`Price alarm set for item: ${alarm.id}`);
    }
    else if (target.includes(':')) {
        const parts = target.split(':');
        if (parts.length === 2) {
            const alarm = setPriceAlarmForCategory(parts[0], targetPrice);
            console.log(`Price alarm set for category ${parts[0]}: ${alarm.id}`);
        }
        else if (parts.length === 3) {
            const filters = {};
            const filterParts = parts[2].split(',');
            filterParts.forEach((f) => {
                const [k, v] = f.split('=');
                if (k && v)
                    filters[k] = v;
            });
            const alarm = setPriceAlarmForCategoryWithFilter(parts[0], filters, targetPrice);
            console.log(`Price alarm set for category ${parts[0]} with filters: ${alarm.id}`);
        }
    }
    else {
        console.error('Invalid target format. Use: URL, category:param, or category:param:filters');
    }
});
alarm
    .command('list')
    .description('List active price alarms')
    .option('-o, --output <format>', 'Output format (json, csv, table)', 'json')
    .action(async (opts) => {
    const alarms = getActiveAlarms();
    await output(alarms, opts.output);
});
alarm
    .command('remove')
    .description('Remove a price alarm')
    .argument('<id>', 'Alarm ID')
    .action(id => {
    const removed = removeAlarm(id);
    if (removed) {
        console.log(`Alarm ${id} removed`);
    }
    else {
        console.error(`Alarm ${id} not found`);
    }
});
alarm
    .command('clear')
    .description('Clear all price alarms')
    .action(() => {
    clearAllAlarms();
    console.log('All alarms cleared');
});
program
    .command('compare')
    .description('Compare items')
    .argument('<urls...>', 'Item URLs to compare')
    .option('-o, --output <format>', 'Output format (json, csv, table)', 'table')
    .action(async (urls, opts) => {
    const result = await compareItems(urls);
    switch (opts.output) {
        case 'json':
            await output(formatComparisonJson(result), 'json');
            break;
        case 'csv':
            await output(formatComparisonCsv(result), 'csv');
            break;
        case 'table':
        default:
            console.log(formatComparisonTable(result));
            break;
    }
});
program.parse();
