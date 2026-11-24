import { Guild, guildFromData, guildToData, maxAttempts, startingGold, HallOfFame, hallFromData, hallToData, Retirement} from "../guild";
import { err, ok, type Result } from "../result";
import { readJsonFile, writeJsonFile } from "./persistence";

export const defaultSavePath: string = "data/guild.json";
export const defaultHallPath: string = "data/hall.json";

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
	hallPath: string;
	hall: HallOfFame;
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
export async function loadService(savePath: string, hallPath: string): Promise<Result<AppService, string>> {
	const hallRead: Result<unknown, string> = await readJsonFile(hallPath);
	if (hallRead.ok === false) {
		return err(hallRead.error)
	}
	let hall: HallOfFame = new HallOfFame([]);
	if (hallRead.value !== undefined) {
		const hallLoaded: Result<HallOfFame, string> = hallFromData(hallRead.value);
		if (hallLoaded.ok === false) {
			return err(hallPath + " does not hold a valid hall of fame: " + hallLoaded.error);
		}
		hall = hallLoaded.value;
	}

	const read: Result<unknown, string> = await readJsonFile(savePath);
	if (read.ok === false) {
		return read;
	}
	if (read.value === undefined) {
		return ok({ name: "guild-master", savePath: savePath, guild: newGuild(), hallPath: hallPath, hall: hall });
	}
	const loaded: Result<Guild, string> = guildFromData(read.value);
	if (loaded.ok === false) {
		return err(savePath + " does not hold a valid guild: " + loaded.error);
	}
	return ok({ name: "guild-master", savePath: savePath, guild: loaded.value, hallPath: hallPath, hall: hall });
}

/**
 * Builds the service the server runs with. `start.ts` calls it
 * when the server is started. In Phase 2, load saved state from
 * disk here. Tests build their own AppService to control their state.
 *
 * @returns the service handlers will be given
 */
export async function startService(savePath: string = defaultSavePath, hallPath: string = defaultHallPath): Promise<AppService> {
	const loaded: Result<AppService, string> = await loadService(savePath, hallPath);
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

/**
 * saves the hall of fame
 */
export async function saveRetirement(service: AppService, hall: HallOfFame): Promise<Result<void, string>> {
	const written: Result<void, string> = await writeJsonFile(service.hallPath, hallToData(hall));
	if (written.ok === false) {
		return written;
	}
	const guildSaved: Result<void, string> = await writeJsonFile(service.savePath, guildToData(newGuild()));
	if (guildSaved.ok === false) {
		return guildSaved;
	}
	service.hall = hall;
	return ok(undefined);
}
