import type {HeroClass, QuestType} from "../guild";
import type {Result} from "../result";

/** shape of fetch */
export type FetchLike = (url: string, init?: RequestInit) => Promise<Response>;

/** A hero, as teh service sends it */
export type HeroView = {
    name: string
    heroClass: HeroClass
    power: number
    cost: number
}

/** The guild, as GET /guild and every changing request sends it */
export type GuildView = {
    gold: number
    party: HeroView[]
    questType: QuestType
    questDifficulty: number
    questsWon: number
    attemptsLeft: number
    partyPower: number
    winChance: number
}

const HERO_CLASS: HeroClass[] = ["warrior", "mage", "healer"];
const QUEST_TYPE: QuestType[] = ["banditRaid", "monsterHunt", "cursedRuins", "plagueVillage"];

// --- shape checking ----------------------------------------------------------

/**
 * the fields of a JSON object
 * 
 * @param {unknown} value a parsed JSON value
 * @returns {Record<string, unknown> | undefined} a copy of its fields, or undefined if value is null, an array, or not an object
 */
function fieldsOf(value: unknown): Record<string, unknown> | undefined{
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
        return undefined;
    }
    return Object.fromEntries(Object.entries(value))
}

/**
 * one field taht must be a string
 * 
 * @param {Record<string, unknown>} fields the fields of a JSON object
 * @param {string} name the name of the field to extract
 * @returns {Result<string, string>} the string value of the field
 */
function stringField(fields: Record<string, unknown>, name: string): Result<string, string> {
    const value: unknown = fields[name];
    if (typeof value !== "string") {
        return {ok: false, error: "expected a string for field " + name};
    }
    return {ok: true, value: value};
}

/**
 * one field that must be a finite number
 * 
 * @param {Record<string, unknown>} fields the fields of a JSON object
 * @param {string} name the name of the field to extract
 * @returns {Result<number, string>} the number value of the field
 */
function numberField(fields: Record<string, unknown>, name: string): Result<number, string> {
    const value: unknown = fields[name];
    if (typeof value !== "number" || !Number.isFinite(value)) {
        return {ok: false, error: "expected a number for  " + name};
    }
    return {ok: true, value: value};
}

/**
 * checks every element of a JSON array with `toItem`, stopping at the first error
 * 
 * @param {unknown} value a parsed JSON value
 * @param {(item: unknown) => Result<T, string>} toItem the check for one element
 * @returns {Result<T[], string>} the array of converted values, or an error if any element is invalid
 */
function toList<T>(value: unknown, toItem: (item: unknown) => Result<T, string>): Result<T[], string> {
    if (!Array.isArray(value)) {
        return {ok: false, error: "expected an list"};
    }
    const items: T[] = [];
    for (const item of value) {
        const converted: Result<T, string> = toItem(item);
        if (converted.ok === false) {
            return converted;
        }
        items.push(converted.value);
    }
    return {ok: true, value: items};
}

/**
 * checks that a value is a HeroView
 * 
 * @param {unknown} value one hero from a response body
 * @returns {Result<HeroView, string>} the hero, or an error if it is invalid
 */
function tohero(value: unknown): Result<HeroView, string> {
    const fields: Record<string, unknown> | undefined = fieldsOf(value);
    if (fields === undefined) {
        return {ok: false, error: "expected a hero object"};
    }
    const name: Result<string, string> = stringField(fields, "name");
    const power: Result<number, string> = numberField(fields, "power");
    const cost: Result<number, string> = numberField(fields, "cost");
    const heroClass: HeroClass | undefined = HERO_CLASS.find((known: HeroClass) => known === fields["heroClass"]);
    if (name.ok === false) {
        return name;
    }
    if (power.ok === false) {
        return power;
    }  
    if (cost.ok === false) {
        return cost;
    }
    if (heroClass === undefined) {
        return {ok: false, error: "expected a hero class for heroClass"};
    }
    return {ok: true, value: {name: name.value, power: power.value, cost: cost.value, heroClass: heroClass}};
}

/**
 * checks that a value is a GuildView
 * 
 * @param {unknown} value theguild from a response body
 * @returns {Result<GuildView, string>} the guild, or an error if it is invalid
 */
function toGuild(value: unknown): Result<GuildView, string> {
    const fields: Record<string, unknown> | undefined = fieldsOf(value);
    if (fields === undefined) {
        return {ok: false, error: "expected a guild object"};
    }
    const party: Result<HeroView[], string> = toList(fields["party"], tohero);
    if(party.ok === false) {
        return party;
    }
    const questType: QuestType | undefined = QUEST_TYPE.find((known: QuestType) => known === fields["questType"]);
    if (questType === undefined) {
        return {ok: false, error: "expected a quest type for questType"};
    }
    const numbers: string[] = ["gold", "questDifficulty", "questsWon", "attemptsLeft", "partyPower", "winChance"];
    for (const name of numbers) {
        const checked: Result<number, string> = numberField(fields, name);
        if (checked.ok === false) {
            return checked;
        }
    }
    return {ok: true, value: {
        gold: fields.gold as number,
        party: party.value,
        questType: questType,
        questDifficulty: fields.questDifficulty as number,
        questsWon: fields.questsWon as number,
        attemptsLeft: fields.attemptsLeft as number,
        partyPower: fields.partyPower as number,
        winChance: fields.winChance as number
    }};
}

/**
 * checks taht a value is one hall of fame entry
 * 
 * @param {unknown} value one entry of the GET /hall response body
 * @returns {Result<number, string>} the entry, or an error if it is invalid
 */
function toEntry(value: unknown): Result<number, string> {
    if (typeof value !== "number" ) {
        return {ok: false, error: "expected a number for hall of fameentry"};
    }
    return {ok: true, value: value};
}

// --- talking to the service --------------------------------------------------

/**
 * a response's body, parsed as JSON
 * 
 * @param {Response} response the response from fetch
 * @returns {Promise<unknown>} the parsed body, or an error if it is not valid JSON
 */
async function bodyOf(response: Response): Promise<unknown> {
    try {
        return await response.json()
    } catch{
        return undefined
    }
}

/** 
 * the error message a failure response carries
 * 
 * @params {number} status the response's status code
 * @params {unknown} body the response's body, parsed as JSON
 * @returns {string} the error message, or a generic message if the body is not valid
 */
function failureMessage(status: number, body: unknown): string {
    const fields: Record<string, unknown> | undefined = fieldsOf(body);
    if (fields !== undefined && typeof fields.error === "string") {
        return fields.error
    }
    return "the guild service answered with status " + status
}

/**
 * sends a request to a relative URL
 * 
 * @param {FetchLike} fetch the fetch function to use
 * @param {string} method the HTTP method to use
 * @param {string} path the relative URL to send the request to
 * @param {unknown} body the body of the request, or undefined if there is no body
 * @returns {Promise<Result<unknown, string>>} the parsed body of the response, or an error if the request failed or the body was not valid JSON
 */
async function send(fetch: FetchLike, method: string, url: string, body?: unknown): Promise<Result<unknown, string>> {
    let init: RequestInit = { method: method };
    if (body !== undefined) {
        init = { method: method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
    }
    try {
        const response: Response = await fetch(url, init);
        const parsed: unknown = await bodyOf(response);
        if (response.ok === false) {
            return {ok: false, error: failureMessage(response.status, parsed)};
        }
        return {ok: true, value: parsed};
    } catch (error) {
        return {ok: false, error: "could not reach the guild service: "+String(error)};
    }
}

// --- the endpoints -------------------------------------------------------------

/**
 * GET /tavern: the hereos offered this quest
 * 
 * @param {FetchLike} fetch the fetch function to use
 * @returns {Promise<Result<HeroView[], string>>} the heroes, or an error if the request failed or the response was invalid
 */
export async function getTavern(fetchLike: FetchLike): Promise<Result<HeroView[], string>> {
    const body: Result<unknown, string> = await send(fetchLike, "GET", "tavern");
    if(body.ok === false) {
        return body;
    }
    return toList(body.value, tohero);
}

/**
 * GET /guild/affordable: the offered hereos the guild could hire now
 * 
 * @param {FetchLike} fetch the fetch function to use
 * @returns {Promise<Result<HeroView[], string>>} the heroes, or an error if the request failed or the response was invalid
 */
export async function getAffordable(fetchLike: FetchLike): Promise<Result<HeroView[], string>> {
    const body: Result<unknown, string> = await send(fetchLike, "GET", "guild/affordable");
    if(body.ok === false) {
        return body;
    }
    return toList(body.value, tohero);
}
/**
 * GET /guild: the guild's current state
 * 
 * @param {FetchLike} fetch the fetch function to use
 * @returns {Promise<Result<GuildView, string>>} the guild, or an error if the request failed or the response was invalid
 */
export async function getGuild(fetchLike: FetchLike): Promise<Result<GuildView, string>> {
    const body: Result<unknown, string> = await send(fetchLike, "GET", "guild");
    if(body.ok === false) {
        return body;
    }
    return toGuild(body.value);
}

/**
 * POST /guild/party: hire a hero
 * 
 * @param {FetchLike} fetch the fetch function to use
 * @param {string} name the name of the hero to hire
 * @returns {Promise<Result<GuildView, string>>} the guild after hiring, or an error if the request failed or the response was invalid
 */
export async function hireHero(fetchLike: FetchLike, name: string): Promise<Result<GuildView, string>> {
    const body: Result<unknown, string> = await send(fetchLike, "POST", "guild/party", {name: name});
    if(body.ok === false) {
        return body;
    }
    return toGuild(body.value);
}

/**
 * DELETE /guild/party/:name: dismiss a hero
 * 
 * @param {FetchLike} fetch the fetch function to use
 * @param {string} name the name of the hero to dismiss
 * @returns {Promise<Result<GuildView, string>>} the guild after dismissing, or an error if the request failed or the response was invalid
 */
export async function dismissHero(fetchLike: FetchLike, name: string): Promise<Result<GuildView, string>> {
    const body: Result<unknown, string> = await send(fetchLike, "DELETE", "guild/party/" + encodeURIComponent(name));
    if(body.ok === false) {
        return body;
    }
    return toGuild(body.value);
}

/**
 * POST /guild/quest: send the party on a quest
 * 
 * @param {FetchLike} fetch the fetch function to use
 * @param {number} roll the roll to use for the quest
 * @returns {Promise<Result<GuildView, string>>} the guild after the quest, or an error if the request failed or the response was invalid
 */
export async function goOnQuest(fetchLike: FetchLike, roll: number): Promise<Result<GuildView, string>> {
    const body: Result<unknown, string> = await send(fetchLike, "POST", "guild/quest", {roll: roll});
    if(body.ok === false) {
        return body;
    }
    return toGuild(body.value);
}

/**
 * POST /guild/retire: retire the guild
 * 
 * @param {FetchLike} fetch the fetch function to use
 * @returns {Promise<Result<GuildView, string>>} the guild after retiring, or an error if the request failed or the response was invalid
 */
export async function retire(fetchLike: FetchLike): Promise<Result<GuildView, string>> {
    const body: Result<unknown, string> = await send(fetchLike, "POST", "guild/retire");
    if(body.ok === false) {
        return body;
    }
    return toGuild(body.value);
}

/**
 * GET /hall: the hall of fame
 * 
 * @param {FetchLike} fetch the fetch function to use
 * @returns {Promise<Result<number[], string>>} the hall of fame, or an error if the request failed or the response was invalid
 */
export async function getHall(fetchLike: FetchLike): Promise<Result<number[], string>> {
    const body: Result<unknown, string> = await send(fetchLike, "GET", "hall");
    if(body.ok === false) {
        return body;
    }
    return toList(body.value, toEntry);
}