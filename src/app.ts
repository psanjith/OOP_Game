import type { FetchLike } from "./client/api";
import { GuildPage } from "./page";

/**
 * Starts the Guild Master page. 
 *
 * @param {Document} document the page, which must contain the elements in public/index.html
 * @param {FetchLike} fetchLike the function to send requests with
 * @returns {Promise<void>} settles once the page is shown; rejects if the page is missing an element
 */
export async function wire(document: Document, fetchLike: FetchLike): Promise<void> {
	const page: GuildPage = new GuildPage(document, fetchLike);
	await page.start();
}