import { wire } from "./app";

/**
 * The browser entry point
 */
wire(document, (url: string, init?: RequestInit): Promise<Response> => fetch(url, init)).catch(
	(error: unknown): void => {
		document.body.textContent = "Guild Master could not start: " + String(error);
	},
);