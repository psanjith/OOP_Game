import { Result } from "./result.js";

// classes of heroes
export type HeroClass = "warrior" | "mage" | "healer";

// a hero who can be hired from the tavern.
export type Hero = {
	name: string; // name cannot be ""
	heroClass: HeroClass;
	power: number; // whole number >= 1
	cost: number; // whole number >= 0
};

/**
 * Creates a hero
 *
 * precondition: power and cost are whole numbers
 *
 * @param {HeroClass} heroClass the hero's class
 * @param {string} name the hero's name
 * @param {number} power the hero's power that they add to the party
 * @param {number} cost the cost of hiring the hero(in gold)
 * @returns {Result<Hero, string>} a Result containing the hero if successful, or an error message if not
 */
export function makeHero(heroClass: HeroClass, name: string, power: number, cost: number): Result<Hero, string> {
	return { ok: false, error: "Name cannot be empty" };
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
	return [{ name: "", heroClass: "warrior", power: 1, cost: 0 }];
}

/**
 * Looks up hero by name
 *
 * @param {string} name the name of the hero to look up
 * @returns {Result<Hero, string>} the hero if found, or an error message if not found
 */
export function findTavernHero(name: string): Result<Hero, string> {
	return { ok: false, error: "Hero not found" };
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
    }else if (questType === "cursedRuins") {
        return "mage";
    }else if (questType === "plagueVillage") {
        return "healer";
    }
    return null;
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
    } else if (questType === "plagueVillage") {
        return "banditRaid";
    }
    return "banditRaid";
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

// a guild has its gold, its party of heroes, and its current quest
//Invariant: gold >= 0, the party has at most maxPartySize heroes with no two sharing a name, questsWon >= 0, and 1 <= attemptsLeft <= maxAttempts.
export type Guild = {
	getGold(): number; // >= 0
	getParty(): Hero[]; // has to be <= maxPartySize and no two heroes can have the same name
	getQuestType(): QuestType;
	getQuestDifficulty(): number;
	getQuestsWon(): number; // >= 0
	getAttemptsLeft(): number; // has to be <= maxAttempts and >= 1
	affordableHeroes(): Hero[];
	partyPower(): number;
	winChance(): number;
	/**
	 * Hires the named tavern hero, paying their cost.
	 * Returns ok: false with an error if the hero isn't in the tavern, is already
	 * in the party, the party is full, or the guild can't afford them.
	 */
	recruit(heroName: string): Result<Guild, string>;
	/**
	 * Removes the named hero from the party and refunds half their cost, rounded down.
	 * Returns ok: false with an error if the hero isn't in the party.
	 */
	dismiss(heroName: string): Result<Guild, string>;
	/**
	 * Sends the party on the current quest; it's won if chanceRoll <= winChance().
	 * Returns ok: false with an error if the party is empty.
	 *
	 * Precondition: chanceRoll is a whole number from 1 to 100.
	 */
	sendOnQuest(chanceRoll: number): Result<Guild, string>;
};

/**
 * creates a Guild with the given properties
 *
 * precondition: gold, questsWon, attemptsLeft are whole numbers
 *
 * @param {number} gold the guild's gold
 * @param {Hero[]} party the guild's party of heroes
 * @param {QuestType} questType the guild's current quest type
 * @param {number} questsWon the number of quests the guild has won
 * @param {number} attemptsLeft the number of attempts left on the current quest
 * @returns {Result<Guild, string>} a new guild with the given properties or an error message if the Guild invariants are broken
 */
export function makeGuild(
	gold: number,
	party: Hero[],
	questType: QuestType,
	questsWon: number,
	attemptsLeft: number,
): Result<Guild, string> {
	return { ok: false, error: "still have to make it" };
}
