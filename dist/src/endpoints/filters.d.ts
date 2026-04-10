import type {FilterCategory} from '../types/index.js'
export declare function getFilters(url: string): Promise<FilterCategory>
export declare function getFiltersForCategory(
	categoryParam: string,
): Promise<FilterCategory>
export declare function getFiltersForSubCategory(
	subCategoryParam: string,
): Promise<FilterCategory>
export declare function getFiltersForCategoryAndSubCategory(
	categoryParam: string,
	subCategoryParam: string,
): Promise<FilterCategory>
export declare function buildFilterParams(
	filters: Record<string, string>,
): Record<string, string>
