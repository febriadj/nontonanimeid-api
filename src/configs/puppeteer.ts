import puppeteer, { Browser, LaunchOptions, Page, Viewport } from "puppeteer";

export interface PuppeteerOptions {
    viewport: Viewport;
    launch: LaunchOptions;
}

/**
 * Puppeteer Configuration.
 * @description This class is used to configure and manage the Puppeteer browser instance.
 * @example
 * const browser = new Puppeteer();
 * const page = await browser.get("https://example.com");
 */
export default class Puppeteer {
    private browser: Browser | null = null;
    private options: PuppeteerOptions = {
        viewport: { width: 1080, height: 1024 },
        launch: {
            headless: process.env.NODE_ENV === "production",
            executablePath:
                process.env.PUPPETEER_EXECUTABLE_PATH ||
                "/opt/homebrew/bin/chromium",
        },
    };

    /**
     * Constructor Options.
     * @param {PuppeteerOptions?} options - Puppeteer options.
     * @description This constructor is used to set the options for the Puppeteer browser instance.
     */
    constructor(options?: PuppeteerOptions) {
        this.options = {
            ...this.options,
            ...options,
        };
    }

    /**
     * Get the page instance.
     * @description This method is used to launch the browser and open a new page.
     * @param {string} url - URL to navigate to.
     * @returns {Promise<Page>}
     */
    async get(url: string): Promise<Page> {
        const browser = await puppeteer.launch(this.options.launch);
        const page = await browser.newPage();

        await page.goto(url);
        await page.setViewport(this.options.viewport);

        this.browser = browser;
        return page;
    }

    /**
     * Close the browser instance.
     * @description This method is used to close the browser instance.
     * @returns {Promise<void>}
     */
    async destroy(): Promise<void> {
        if (this.browser) {
            await this.browser.close();
        }
    }
}
