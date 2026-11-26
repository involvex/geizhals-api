export interface WebviewScraperOptions {
    headless?: boolean;
    userDataDir?: string;
    timeout?: number;
}
export declare class WebviewScraper {
    private webview;
    private timeout;
    constructor(options?: WebviewScraperOptions);
    init(): Promise<void>;
    getPageContent(url: string): Promise<string>;
    private waitForPageLoad;
    eval<T>(script: string): Promise<T>;
    waitForSelector(selector: string, timeout?: number): Promise<boolean>;
    click(selector: string): Promise<void>;
    fillInput(selector: string, value: string): Promise<void>;
    scrollToBottom(): Promise<void>;
    waitForNetworkIdle(timeout?: number): Promise<void>;
    extractLinks(selector: string): Promise<string[]>;
    extractText(selector: string): Promise<string[]>;
    extractAttribute(selector: string, attr: string): Promise<string[]>;
    close(): void;
    destroy(): void;
}
export declare function getPageWithWebview(url: string): Promise<string>;
export declare function closeWebview(): Promise<void>;
