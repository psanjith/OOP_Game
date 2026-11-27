import { Result } from "./result.js";

// classes of heroes
export type HeroClass = "warrior" | "mage" | "healer";

// a hero who can be hired from the tavern.

export class Hero {
	private readonly name: string;
	private readonly heroClass: HeroClass;
	private readonly power: number;
	private readonly cost: number;

	/**
	 * Creates a hero with the given properties.
	 *
	 * Precondition: name is not "", power >= 1, cost >= 0
	 *
	 * @param {string} name the hero's name
	 * @param {HeroClass} heroClass the hero's class
	 * @param {number} power the hero's power that they add to the party
	 * @param {number} cost the cost of hiring the hero (in gold)
	 */

	public constructor(heroClass: HeroClass, name: string, power: number, cost: number) {
		if (name === "") {
			throw new Error("A hero's name cannot be empty");
		}
		if (power < 1) {
			throw new Error("A hero's power must be at least 1");
		}
		if (cost < 0) {
			throw new Error("A hero's cost cannot be negative");
		}
		this.name = name;
		this.heroClass = heroClass;
		this.power = power;
		this.cost = cost;
	}
	public getName(): string {
		return this.name;
	}
	public getHeroClass(): HeroClass {
		return this.heroClass;
	}
	public getPower(): number {
		return this.power;
	}
	public getCost(): number {
		return this.cost;
	}
}

/**
 * A party of heroes, in hiring order. This is the guild's collection.
 *
 * Invariant:
 *  1. The party has at most maxPartySize heroes.
 *  2. No two heroes in the party share a name.
 */
export class Party {
	private readonly heroes: Hero[];

	/**
	 * Creates a party with the given heroes.
	 *
	 * @param{Hero[]} heroes the party's heroes
	 * @throws{Error} if the party invariant is violated
	 */
	public constructor(heroes: Hero[]) {
		if (heroes.length > maxPartySize) {
			throw new Error(" A party cannot have more than 4 heroes");
		}
		for (const hero of heroes) {
			const sameName: Hero[] = heroes.filter((other: Hero) => other.getName() === hero.getName());
			if (sameName.length > 1) {
				throw new Error("A party cannot have two heroes with the same name");
			}
		}
		this.heroes = heroes.slice(0, heroes.length);
	}
	/** @returns {Hero[]} a copy of the party's heroes */
	public getHeroes(): Hero[] {
		return this.heroes.slice(0, this.heroes.length);
	}
	/** @returns {number} the number of heroes in the party */
	public size(): number {
		return this.heroes.length;
	}
	/** @returns {Hero | undefined} the hero with the given name, or undefined if not found */
	public find(name: string): Hero | undefined {
		return this.heroes.find((hero: Hero) => hero.getName() === name);
	}
	/** @returns {boolean} true if party has maxPartySize heroes, false otherwise */
	public isFull(): boolean {
		return this.heroes.length >= maxPartySize;
	}

	/** @returns {boolean} true if the party has a hero with the given name, false otherwise */
	public has(name: string): boolean {
		return this.find(name) !== undefined;
	}

	/**
	 * @param {QuestType} questType the type of quest for which to calculate the party's power
	 * @returns {number} the total power of the party for the given quest type */

	public power(questType: QuestType): number {
		const bonus: HeroClass | null = bonusClass(questType);
		return this.heroes.reduce((sum: number, hero: Hero) => {
			if (hero.getHeroClass() === bonus) {
				return sum + hero.getPower() * 2;
			}
			return sum + hero.getPower();
		}, 0);
	}

	/**
	 * @param {Hero} hero the hero to add to the party
	 * @returns {Result<Party, string>} a new party with the hero added, or an error message if the party invariant is violated
	 */
	public add(hero: Hero): Result<Party, string> {
		if (this.isFull()) {
			return { ok: false, error: "Party cannot have more than 4 heroes" };
		}
		if (this.has(hero.getName())) {
			return { ok: false, error: "Party cannot have two heroes with the same name" };
		}
		return { ok: true, value: new Party(this.heroes.concat(hero)) };
	}

	/**
	 * @param {string} name the name of the hero to remove from the party
	 * @returns {Result<Party, string>} a new party with the hero removed, or an error message if the hero is not in the party
	 */
	public remove(name: string): Result<Party, string> {
		if (this.has(name) === false) {
			return { ok: false, error: "Hero isn't in the party" };
		}
		return { ok: true, value: new Party(this.heroes.filter((hero: Hero) => hero.getName() !== name)) };
	}
}

/**
 * Returns the heroes in the tavern:
 * Squire(warrior, power 10, cost 15), Scholar((healer, 12, 15),
 * Apprentice(mage, 15, 25), Knight(warrior, 30, 50),
 * Paladin(healer, 35, 60), Sorceress (mage, 40, 70)
 *
 *
 * @returns {Hero[]} an array of the heroes in the tavern
 */
export function tavern(): Hero[] {
	return [
		new Hero("warrior", "Squire", 10, 15),
		new Hero("healer", "Scholar", 12, 15),
		new Hero("mage", "Apprentice", 15, 25),
		new Hero("warrior", "Knight", 30, 50),
		new Hero("healer", "Paladin", 35, 60),
		new Hero("mage", "Sorceress", 40, 70),
	];
}

/**
 * tavern heroes offered for a quest
 */
export function tavernRotation(questType: QuestType): string[] {
	if (questType === "banditRaid") {
		return ["Squire", "Scholar", "Knight"];
	} else if (questType === "monsterHunt") {
		return ["Apprentice", "Paladin", "Sorceress"];
	} else if (questType === "cursedRuins") {
		return ["Squire", "Apprentice", "Paladin"];
	} else {
		return ["Scholar", "Knight", "Sorceress"];
	}
}

/**
 * Lists the hereos the tavern offeres after a number of wins
 * Precondition: wins is a whole number >= 0
 * @param {number} questsWon the number of quests won
 * @returns {Hero[]} the heroes offered by the tavern after the given number of wins
 */
export function offeredHeroes(questType: QuestType): Hero[] {
	 const names: string[] = tavernRotation(questType);
	 return tavern().filter((hero: Hero) => names.includes(hero.getName()));
}

/**
 * Looks up hero by name
 *
 * @param {string} name the name of the hero to look up
 * @returns {Result<Hero, string>} the hero if found, or an error message if not found
 */
export function findTavernHero(name: string): Result<Hero, string> {
	const hero: Hero | undefined = tavern().find((h: Hero) => h.getName() === name);
	if (hero === undefined) {
		return { ok: false, error: "Hero not found" };
	}
	return { ok: true, value: hero };
}

// kinds of quests
export type QuestType = "banditRaid" | "monsterHunt" | "cursedRuins" | "plagueVillage";

/**
 * returns a hero class whose power is doubled for the given quest type(if there is one)
 *
 * @param {QuestType} questType the type of quest
 * @returns {HeroClass | null} the hero class whose power is doubled for the given quest type, or null if the quest is a bandit raid
 */
export function bonusClass(questType: QuestType): HeroClass | null {
	if (questType === "banditRaid") {
		return null;
	} else if (questType === "monsterHunt") {
		return "warrior";
	} else if (questType === "cursedRuins") {
		return "mage";
	} else {
		return "healer";
	}
}

/**
 * returns the next quest type in the order of banditRaid -> monsterHunt -> cursedRuins -> plagueVillage -> banditRaid
 *
 * @param {QuestType} questType the current quest type
 * @returns {QuestType} the next quest type in the order
 */
export function nextQuestType(questType: QuestType): QuestType {
	if (questType === "banditRaid") {
		return "monsterHunt";
	} else if (questType === "monsterHunt") {
		return "cursedRuins";
	} else if (questType === "cursedRuins") {
		return "plagueVillage";
	} else {
		return "banditRaid";
	}
}

export const startingGold: number = 100;
export const maxPartySize: number = 4;
export const maxAttempts: number = 3;
export const baseDifficulty: number = 60;
export const difficultyStep: number = 10;
export const consolationPercent: number = 25;
export const expiryPenaltyPercent: number = 25;

/**
 * difficulty of next quest increases by difficultyStep when a qeust is completed
 *
 * @param {number} questsWon the number of quests won
 * @returns {number} the difficulty of the next quest(baseDifficulty + questsWon * difficultyStep)
 */
export function questDifficulty(questsWon: number): number {
	return baseDifficulty + questsWon * difficultyStep;
}

export class Guild {
	private readonly gold: number;
	private readonly party: Party;
	private readonly questType: QuestType;
	private readonly questsWon: number;
	private readonly attemptsLeft: number;

	/**
	 * creates a guild with the given properties
	 * precondition: gold, questsWon, attemptsLeft are whole numbers
	 * @param {number} gold the guild's gold
	 * @param {Hero[]} party the guild's party of heroes
	 * @param {QuestType} questType the guild's current quest type
	 * @param {number} questsWon the number of quests the guild has won
	 * @param {number} attemptsLeft the number of attempts left on the current quest
	 */

	public constructor(gold: number, party: Hero[], questType: QuestType, questsWon: number, attemptsLeft: number) {
		if (gold < 0) {
			throw new Error("A guild's gold cannot be negative");
		}
		const ownParty: Party = new Party(party);
		if (questsWon < 0) {
			throw new Error("A guild's quests won cannot be negative");
		}
		if (attemptsLeft < 1 || attemptsLeft > maxAttempts) {
			throw new Error("A guild's attempts left must be between 1 and 3");
		}
		this.gold = gold;
		this.party = ownParty;
		this.questType = questType;
		this.questsWon = questsWon;
		this.attemptsLeft = attemptsLeft;
	}

	public getGold(): number {
		return this.gold;
	}

	public getParty(): Hero[] {
		return this.party.getHeroes();
	}

	public getQuestType(): QuestType {
		return this.questType;
	}

	public getQuestDifficulty(): number {
		return questDifficulty(this.questsWon);
	}

	public getAttemptsLeft(): number {
		return this.attemptsLeft;
	}

	public getQuestsWon(): number {
		return this.questsWon;
	}

	public getTavern(): Hero[] {
		return offeredHeroes(this.questType);
	}

	public affordableHeroes(): Hero[] {
		return this.getTavern().filter((hero: Hero) => this.canHire(hero));
	}

	public partyPower(): number {
		return this.party.power(this.questType);
	}

	public winChance(): number {
		return (this.party.power(this.questType) * 100) / this.getQuestDifficulty();
	}

	public recruit(heroName: string): Result<Guild, string> {
		const found: Result<Hero, string> = findTavernHero(heroName);
		const offered: Hero | undefined = this.getTavern().find((hero: Hero) => hero.getName() === heroName);
		if (found.ok === false) {
			return found;
		}
		if (offered === undefined) {
			return { ok: false, error: "this hero is not offered by the tavern" };
		}
		const hero: Hero = found.value;
		if (this.party.has(hero.getName())) {
			return { ok: false, error: "this hero is already in the party" };
		}
		if (this.party.isFull()) {
			return { ok: false, error: "the party is full" };
		}
		if (this.gold < hero.getCost()) {
			return { ok: false, error: "the guild can't afford this hero" };
		}
		const added: Result<Party, string> = this.party.add(hero);
		if (added.ok === false) {
			return added;
		}
		return {
			ok: true,
			value: new Guild(
				this.gold - hero.getCost(),
				added.value.getHeroes(),
				this.questType,
				this.questsWon,
				this.attemptsLeft,
			),
		};
	}

	public dismiss(heroName: string): Result<Guild, string> {
		const hero: Hero | undefined = this.party.find(heroName);
		const removed: Result<Party, string> = this.party.remove(heroName);
		if (hero === undefined || removed.ok === false) {
			return { ok: false, error: "this hero isn't in the party" };
		}
		const refund: number = Math.floor(hero.getCost() / 2);
		return {
			ok: true,
			value: new Guild(
				this.gold + refund,
				removed.value.getHeroes(),
				this.questType,
				this.questsWon,
				this.attemptsLeft,
			),
		};
	}

	public sendOnQuest(chanceRoll: number): Result<Guild, string> {
		if (this.party.size() === 0) {
			return { ok: false, error: "the party is empty" };
		}
		const difficulty: number = this.getQuestDifficulty();
		const heroes: Hero[] = this.party.getHeroes();
		if (chanceRoll <= this.winChance()) {
			return {
				ok: true,
				value: new Guild(this.gold + difficulty, [], nextQuestType(this.questType), this.questsWon + 1, maxAttempts),
			};
		}
		if (this.attemptsLeft === maxAttempts) {
			const consolation: number = Math.floor((difficulty * consolationPercent) / 100);
			return {
				ok: true,
				value: new Guild(this.gold + consolation, heroes, this.questType, this.questsWon, this.attemptsLeft - 1),
			};
		}
		if (this.attemptsLeft > 1) {
			return {
				ok: true,
				value: new Guild(this.gold, heroes, this.questType, this.questsWon, this.attemptsLeft - 1),
			};
		}
		const penalty: number = Math.floor((this.gold * expiryPenaltyPercent) / 100);
		return {
			ok: true,
			value: new Guild(
				Math.max(0, this.gold - penalty),
				heroes,
				nextQuestType(this.questType),
				this.questsWon,
				maxAttempts,
			),
		};
	}

	private canHire(hero: Hero): boolean {
		if (this.gold < hero.getCost()) {
			return false;
		}
		if (this.party.has(hero.getName())) {
			return false;
		}
		return this.party.isFull() === false;
	}

	/**	@returns {boolean} true if the guild is exactly as a new guild starts */
	public isBrandNew(): boolean {
		return (
			this.gold === startingGold &&
			this.party.size() === 0 &&
			this.questType === "banditRaid" &&
			this.questsWon === 0 &&
			this.attemptsLeft === maxAttempts
		)
	}
}

export type GuildData = {
	gold: number;
	party: string[];
	questType: QuestType;
	questsWon: number;
	attemptsLeft: number;
};

/** convert guild into data to save as JSON
 * @param {Guild} guild the guild to save
 * @returns {GuildData} the guild data to save as JSON
 */
export function guildToData(guild: Guild): GuildData {
	return {
		gold: guild.getGold(),
		party: guild.getParty().map((hero: Hero) => hero.getName()),
		questType: guild.getQuestType(),
		questsWon: guild.getQuestsWon(),
		attemptsLeft: guild.getAttemptsLeft(),
	};
}

/** convert guild data back into a guild
 * @param {unknown} data the parsed JSON data to convert into a guild
 * @returns {Result<Guild, string>} the guild if the data is valid, or an error message if the data is invalid
 */
export function guildFromData(data: unknown): Result<Guild, string> {
	if (typeof data !== "object" || data === null) {
		return { ok: false, error: "save file must hold a guild object" };
	}
	const fields: Record<string, unknown> = { ...data };
	const gold: unknown = fields.gold;
	const party: unknown = fields.party;
	const questType: unknown = fields.questType;
	const questsWon: unknown = fields.questsWon;
	const attemptsLeft: unknown = fields.attemptsLeft;

	if (typeof gold !== "number" || !Number.isInteger(gold)) {
		return { ok: false, error: "guild gold must be a whole number" };
	}
	if (typeof questsWon !== "number" || !Number.isInteger(questsWon)) {
		return { ok: false, error: "guild quests won must be a whole number" };
	}
	if (typeof attemptsLeft !== "number" || !Number.isInteger(attemptsLeft)) {
		return { ok: false, error: "guild attempts left must be a whole number" };
	}
	if (
		questType !== "banditRaid" &&
		questType !== "monsterHunt" &&
		questType !== "cursedRuins" &&
		questType !== "plagueVillage"
	) {
		return { ok: false, error: "guild quest type must be a valid quest type" };
	}
	if (!Array.isArray(party)) {
		return { ok: false, error: "guild party must be a list of hero names" };
	}

	const heroes: Hero[] = [];
	for (const name of party) {
		if (typeof name !== "string") {
			return { ok: false, error: "guild party must be a list of hero names" };
		}
		const found: Result<Hero, string> = findTavernHero(name);
		if (found.ok === false) {
			return { ok: false, error: "no tavern hero named " + name };
		}
		heroes.push(found.value);
	}

	try {
		return { ok: true, value: new Guild(gold, heroes, questType, questsWon, attemptsLeft) };
	} catch (error) {
		return { ok: false, error: String(error) };
	}
}

export const hallSize: number = 5

/**
 * the best runs of retired guilds, as numbers of quests won
 * 
 * Invariant: at most hallSize entries, each whole number >= 1, highest first
 */
export class HallOfFame {
	private readonly entries: number[];

	/**
	 * creates a hall of fame with the given entries
	 * @param {number[]} entries the entries to add to the hall of fame
	 * @throws {Error} if the entries violate the invariant
	 */
	public constructor(entries: number[]) {
		if (entries.length > hallSize) {
			throw new Error("Hall of fame cannot have more than " + hallSize + " entries");
		}
		for (const entry of entries) {
			if (!Number.isInteger(entry) || entry < 1) {
				throw new Error("Hall of fame entries must be whole numbers >= 1");
			}
		}
		this.entries = entries.toSorted((a, b) => b - a);
	}

	/** @returns {number[]} a copy of the hall of fame entries */
	public getEntries(): number[] {
		return this.entries.slice(0, this.entries.length);
	}

	/**
	 * Records a retired run. A run with 0 wins is not recorded and when the hall is full only the best hallSize runs are kept.
	 * 
	 * @param {number} questsWon the number of quests won in the retired run
	 * @returns {HallOfFame} a new hall of fame with the retired run recorded
	 */
	public record(questsWon: number): HallOfFame {
		if (questsWon === 0) {
			return this
		}
		const all: number[] = this.entries.concat(questsWon).toSorted((a, b) => b - a);
		return new HallOfFame(all.slice(0, hallSize));
	}
}

/**
 * the retirement of a guild, with its hall of fame
 */
export type Retirement = {
	guild: Guild;
	hall: HallOfFame;
}

/**
 * retires a guild(records its run in the hall of fame and starts a new guild)
 * @param {Guild} guild the guild to retire
 * @param {HallOfFame} hall the hall of fame 
 * @returns {Result<Retirement, string>} the new guild and hall or an error when the guild is brand new
 */
export function retireGuild(guild: Guild, hall: HallOfFame): Result<Retirement, string> {
	if (guild.isBrandNew()) {
		return { ok: false, error: "cannot retire a brand new guild" };
	}
	return{
		ok: true,
		value: {
			guild: new Guild(startingGold, [], "banditRaid", 0, maxAttempts),
			hall: hall.record(guild.getQuestsWon()),
		}
	}
}

/**
 * converts a hallof fame into data to save as JSON
 * @param {HallOfFame} hall the hall of fame to save
 * @returns {number[]} the hall of fame data to save as JSON
 */
export function hallToData(hall: HallOfFame): number[] {
	return hall.getEntries();
}

/**
 * converts hall of fame data back into a hall of fame
 * @param {unknown} data the parsed JSON data to convert into a hall of fame
 * @returns {Result<HallOfFame, string>} the hall of fame if the data is valid, or an error message if the data is invalid
 */
export function hallFromData(data: unknown): Result<HallOfFame, string> {
	if (!Array.isArray(data)) {
		return { ok: false, error: "Invalid data format" };
	}
	const entries: number[] = [];
	for (const entry of data) {
		if (typeof entry !== "number") {
			return { ok: false, error: "Hall of fame entries must be a list of numbers" };
		}
		entries.push(entry);
	}
	try{
		return { ok: true, value: new HallOfFame(entries) };
	} catch (error) {
		return { ok: false, error: String(error) };
	}
}

