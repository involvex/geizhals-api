import type {TopItem, SearchOptions} from '../types/index.js'
export declare function getTop10(): Promise<TopItem[]>
export declare function getTopInCategory(
	categoryParam: string,
	options?: SearchOptions,
): Promise<TopItem[]>
export declare function getTopInSubCategory(
	subCategoryParam: string,
	options?: SearchOptions,
): Promise<TopItem[]>
export declare function getTopInCategoryWithFilter(
	categoryParam: string,
	filters: Record<string, string>,
): Promise<TopItem[]>
export declare function getTopInSubCategoryWithFilter(
	subCategoryParam: string,
	filters: Record<string, string>,
): Promise<TopItem[]>
export declare function getTopInCategoryAndSubCategory(
	categoryParam: string,
	subCategoryParam: string,
	options?: SearchOptions,
): Promise<TopItem[]>
