import { Guild, guildFromData, guildToData, maxAttempts, startingGold } from "../guild";
import { err, ok, type Result } from "../result";
import { readJsonFile, writeJsonFile } from "./persistence";

export const defaultSavePath: string = "data/guild.json";

/**
 * The state your handlers work on. Every handler receives this state.
 *
 * Currently, just a name. In Phase 2, you can make it contain any model
 * elements you need to share across your system.
 */
export type AppService = {
	name: string;
	savePath: string;
	guild: Guild;
};

/**
 * new game
 */
export function newGuild(): Guild {
	return new Guild(startingGold, [], "banditRaid", 0, maxAttempts);
}

/**
 * builds the service from the save file at savePath
 */
export async function loadService(savePath: string): Promise<Result<AppService, string>> {
	const read: Result<unknown, string> = await readJsonFile(savePath);
	if (read.ok === false) {
		return read;
	}
	if (read.value === undefined) {
		return ok({ name: "guild-master", savePath: savePath, guild: newGuild() });
	}
	const loaded: Result<Guild, string> = guildFromData(read.value);
	if (loaded.ok === false) {
		return err(savePath + " does not hold a valid guild: " + loaded.error);
	}
	return ok({ name: "guild-master", savePath: savePath, guild: loaded.value });
}

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
export async function startService(savePath: string = defaultSavePath): Promise<AppService> {
	const loaded: Result<AppService, string> = await loadService(savePath);
	if (loaded.ok === false) {
		throw new Error(loaded.error);
	}
	return loaded.value;
}

/**
 * saves a guild
 */
export async function saveGuild(service: AppService, guild: Guild): Promise<Result<void, string>> {
	const written: Result<void, string> = await writeJsonFile(service.savePath, guildToData(guild));
	if (written.ok === false) {
		return written;
	}
	service.guild = guild;
	return ok(undefined);
}
