# Geizhals API

A comprehensive CLI and TypeScript library for fetching data from [geizhals.de](https://geizhals.de), a popular price comparison website for German-speaking regions.

## Features

- **Categories** - Get top categories and subcategories
- **Search** - Search for items and categories
- **Top Items** - Get top 10 items, with support for category/subcategory filtering
- **Item Details** - Get detailed information about specific items
- **Filters** - Get available filters for categories and subcategories
- **Price Alarms** - Set and manage price alarms
- **Compare** - Compare multiple items side by side

## Installation

```bash
bun install
```

## CLI Usage

### Top Items

```bash
# Get global top 10
bun run start top

# Top in category
bun run start top --category cpuamdam4

# Top in subcategory
bun run start top --subcategory 16280

# Top in category with filters
bun run start top --category cpuamdam4 --filter xf=value

# Top in category and subcategory with filters
bun run start top --category cpuamdam4 --subcategory 16280 --filter xf=value
```

### Search

```bash
# Search for items
bun run start search "AMD Ryzen 7"

# Search categories
bun run start search --categories "processor"
```

### Categories

```bash
# List top categories
bun run start categories

# List subcategories for a category
bun run start subcategories cpuamdam4
```

### Item Details

```bash
# Get item details by URL or ID
bun run start item "https://geizhals.de/intel-core-i5-11400f-bx8070811400f-a2492594.html"
```

### Filters

```bash
# Get filters for category
bun run start filters cpuamdam4

# Get filters for subcategory
bun run start filters 16280 --type subcategory
```

### Price Alarms

```bash
# Set price alarm for item
bun run start alarm set "https://geizhals.de/..." 200

# Set price alarm for category
bun run start alarm set category:cpuamdam4 200

# Set price alarm for category with filters
bun run start alarm set category:cpuamdam4:xf=value 200

# List active alarms
bun run start alarm list

# Remove alarm
bun run start alarm remove <id>

# Clear all alarms
bun run start alarm clear
```

### Compare Items

```bash
# Compare multiple items
bun run start compare "url1" "url2" "url3"

# Output as JSON
bun run start compare "url1" "url2" --output json

# Output as CSV
bun run start compare "url1" "url2" --output csv

# Output as table (default)
bun run start compare "url1" "url2" --output table
```

## TypeScript Library

### Import

```typescript
import {
	getTopCategories,
	getSubCategories,
	searchItems,
	getTop10,
	getTopInCategory,
	getItem,
	getFiltersForCategory,
	setPriceAlarm,
	compareItems,
} from 'geizhals-api'
```

### Examples

```typescript
import {getTop10, getTopInCategory} from 'geizhals-api'

// Get global top 10 items
const topItems = await getTop10()

// Get top items in a category
const categoryItems = await getTopInCategory('cpuamdam4', {
	minPrice: 100,
	maxPrice: 500,
	availability: 'inStock',
})
```

```typescript
import {setPriceAlarm, getActiveAlarms} from 'geizhals-api'

// Set a price alarm
const alarm = setPriceAlarm('https://geizhals.de/...', 200)

// List active alarms
const alarms = getActiveAlarms()
```

```typescript
import {compareItems, formatComparisonTable} from 'geizhals-api'

// Compare items
const result = await compareItems(['url1', 'url2'])

// Format as table
console.log(formatComparisonTable(result))
```

## Output Formats

All commands support `--output` flag with values:

- `json` - JSON output
- `csv` - CSV output
- `table` - Table output (default for some commands)

## Webview Support

The library includes a `WebviewScraper` class for handling dynamic pages that require JavaScript execution:

```typescript
import {WebviewScraper, getPageWithWebview, closeWebview} from 'geizhals-api'

// Use webview for dynamic content
const html = await getPageWithWebview('https://example.com')

// Clean up
await closeWebview()
```

Note: webview-bun requires Windows WebView2 runtime on Windows systems.

## Configuration

Price alarms are stored in `~/.config/geizhals-api/alarms.json`.

## License

MIT
