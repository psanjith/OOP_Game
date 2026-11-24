import { findTavernHero, type Guild, type Hero, type Retirement, retireGuild} from "../guild";
import type { Result } from "../result";
import { fail, type HttpRequest, type HttpResponse, type Route, respond } from "./framework/router";
import { type AppService, saveGuild, saveRetirement } from "./service";

/**
 * GET /tavern - no error
 * GET /tavern/:name - 404 if no hero with that name
 * GET /guild/affordable - no error
 * POST /guild/party - 400 if body is not {name: string}, 404 if no hero with that name, 409 if not enough gold or party full or already hired
 * DELETE /guild/party/:name - 404 if no hero with that name in the party
 * GET /guild - no error
 * POST /guild/quest - 400 if body is not {roll: number} or roll is not a whole number 1-100, 409 if the party is empty
 * POST /guild/retire - 409 if the guild is not eligible to retire
 * GET /hall - no error
 */

/**
 * The route table mapping routes to handlers. Routes are tried in order
 * and the first match is used. Add a row for each of your endpoints.
 */
export const routes: Route<AppService>[] = [
	{ method: "GET", pattern: "/health", handler: getHealth },
	{ method: "GET", pattern: "/tavern", handler: getTavern },
	{ method: "GET", pattern: "/tavern/:name", handler: getTavernHero },
	{ method: "GET", pattern: "/guild", handler: getGuild },
	{ method: "GET", pattern: "/guild/affordable", handler: getAffordable },
	{ method: "POST", pattern: "/guild/party", handler: postRecruit },
	{ method: "DELETE", pattern: "/guild/party/:name", handler: deleteHero },
	{ method: "POST", pattern: "/guild/quest", handler: postQuest },
	{ method: "POST", pattern: "/guild/retire", handler: postRetire },
	{ method: "GET", pattern: "/hall", handler: getHall },
];

/**
 * hero as a JSON
 */
type HeroBody = {
	name: string;
	heroClass: string;
	power: number;
	cost: number;
};

/**
 * guild as a JSON
 */
type GuildBody = {
	gold: number;
	party: HeroBody[];
	questType: string;
	questDifficulty: number;
	questsWon: number;
	attemptsLeft: number;
	partyPower: number;
	winChance: number;
};

/**
 * turns hero into object
 */
function heroBody(hero: Hero): HeroBody {
	return {
		name: hero.getName(),
		heroClass: hero.getHeroClass(),
		power: hero.getPower(),
		cost: hero.getCost(),
	};
}

/**
 * turns guild into object
 */
function guildBody(guild: Guild): GuildBody {
	return {
		gold: guild.getGold(),
		party: guild.getParty().map(heroBody),
		questType: guild.getQuestType(),
		questDifficulty: guild.getQuestDifficulty(),
		questsWon: guild.getQuestsWon(),
		attemptsLeft: guild.getAttemptsLeft(),
		partyPower: guild.partyPower(),
		winChance: guild.winChance(),
	};
}

/**
 * saves a guild
 */
async function saveAndRespond(service: AppService, guild: Guild): Promise<HttpResponse> {
	const saved: Result<void, string> = await saveGuild(service, guild);
	if (saved.ok === false) {
		return fail(500, saved.error);
	}
	return respond(200, guildBody(guild));
}

/**
 * GET /health
 */
export function getHealth(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, { ok: true, service: service.name });
}

/**
 * GET /tavern (story 1)
 */
export function getTavern(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, service.guild.getTavern().map(heroBody));
}

/**
 * GET /tavern/:name (story 1)
 */
export function getTavernHero(request: HttpRequest, service: AppService): HttpResponse {
	const hero: Hero | undefined = service.guild.getTavern().find((h) => h.getName() === request.params.name);
	if (hero === undefined) {
		return fail(404, "the tavern has no hero named " + request.params.name + " this quest");
	}
	return respond(200, heroBody(hero));
}

/**
 * GET /guild (story 4 and 6)
 */
export function getGuild(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, guildBody(service.guild));
}

/**
 * GET /guild/affordable (story 1)
 */
export function getAffordable(_request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, service.guild.affordableHeroes().map(heroBody));
}

/**
 * POST /guild/party (story 2)
 */
export async function postRecruit(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const body: unknown = request.body;
	if (typeof body !== "object" || body === null || !("name" in body) || typeof body.name !== "string") {
		return fail(400, "body must be {name: string}");
	}
	if (findTavernHero(body.name).ok === false) {
		return fail(404, "the tavern has no hero named " + body.name);
	}
	const recruited: Result<Guild, string> = service.guild.recruit(body.name);
	if (recruited.ok === false) {
		return fail(409, recruited.error);
	}
	return saveAndRespond(service, recruited.value);
}

/**
 * DELETE /guild/party/:name (story 3)
 */
export async function deleteHero(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const dismissed: Result<Guild, string> = service.guild.dismiss(request.params.name);
	if (dismissed.ok === false) {
		return fail(404, "no hero named " + request.params.name + " is in the party");
	}
	return saveAndRespond(service, dismissed.value);
}

/**
 * POST /guild/quest (story 4)
 */
export async function postQuest(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const body: unknown = request.body;
	if (typeof body !== "object" || body === null || !("roll" in body) || typeof body.roll !== "number") {
		return fail(400, "body must be {roll: number}");
	}
	const roll: number = body.roll;
	if (!Number.isInteger(roll) || roll < 1 || roll > 100) {
		return fail(400, "roll must be an integer between 1 and 100");
	}
	const quested: Result<Guild, string> = service.guild.sendOnQuest(roll);
	if (quested.ok === false) {
		return fail(409, quested.error);
	}
	return await saveAndRespond(service, quested.value);
}

/**
 * 
 * POST /guild/retire (story 7)
 */
export async function postRetire(request: HttpRequest, service: AppService): Promise<HttpResponse> {
	const retired: Result<Retirement, string> = retireGuild(service.guild, service.hall);
	if (retired.ok === false) {
		return fail(409, retired.error);
	}
	const saved: Result<void, string> = await saveRetirement(service, retired.value.hall);
	if (saved.ok === false) {
		return fail(500, saved.error);
	}
	return respond(200, { guild: guildBody(retired.value.guild), hall: retired.value.hall.getEntries() });
}

/**
 * GET /hall (story 7)
 */
export function getHall(request: HttpRequest, service: AppService): HttpResponse {
	return respond(200, service.hall.getEntries());
}

