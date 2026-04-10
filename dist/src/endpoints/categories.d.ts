import type {Category, SubCategory} from '../types/index.js'
export declare function getTopCategories(): Promise<Record<string, Category>>
export declare function getSubCategories(
	categoryParam: string,
): Promise<Record<string, SubCategory>>
export declare function getCategoryByName(
	name: string,
): Promise<Category | null>
export declare function getSubCategoryByName(
	categoryParam: string,
	subName: string,
): Promise<SubCategory | null>
export {getSubCategories as getFinalCategories}
