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
	if (name === "") {
        return { ok: false, error: "A hero's name cannot be empty" };
    }
    if (power < 1){
        return { ok: false, error: "A hero's power must be at least 1" };
    }
    if (cost < 0){
        return { ok: false, error: "A hero's cost cannot be negative" };
    }
    return { ok: true, value: {name: name, heroClass: heroClass, power: power, cost: cost} };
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
	const results: Result<Hero, string>[] = [
        makeHero("warrior", "Squire", 10, 15),
        makeHero("healer", "Scholar", 12, 15),
        makeHero("mage", "Apprentice", 15, 25),
        makeHero("warrior", "Knight", 30, 50),
        makeHero("healer", "Paladin", 35, 60),
        makeHero("mage", "Sorceress", 40, 70),
    ];
    const heroes: Hero[] = [];
    for (const result of results) {
        if (result.ok) {
            heroes.push(result.value);
        } 
    }
    return heroes;
}

/**
 * Looks up hero by name
 *
 * @param {string} name the name of the hero to look up
 * @returns {Result<Hero, string>} the hero if found, or an error message if not found
 */
export function findTavernHero(name: string): Result<Hero, string> {
	const hero: Hero | undefined = tavern().find((h: Hero) => h.name === name)
    if (hero === undefined) {
        return { ok: false, error: "Hero not found"};
    }
    return { ok: true, value: hero};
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
    }else {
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
	if (gold < 0) {
        return { ok: false, error: "Gold cannot be negative" };
    }
    if (party.length > maxPartySize) {
        return { ok: false, error: "Party cannot have more than 4 heros"};
    }
    for (const hero of party) {
        const sameName: Hero[] = party.filter((other: Hero) => other.name === hero.name);
        if (sameName.length > 1) {
            return { ok: false, error: "Party cannot have two heroes with the same name" };
        }
    }
    if (questsWon < 0) {
        return { ok: false, error: "Quests won cannot be negative" };
    }
    if (attemptsLeft < 1) {
        return { ok: false, error: "Attempts left must be between 1 and 3" };
    }
    if (attemptsLeft > maxAttempts) {
        return { ok: false, error: "Attempts left must be between 1 and 3" };
    }

    const ownParty: Hero[] = party.slice(0, party.length);

    function inParty(name: string): boolean {
        return ownParty.find((hero: Hero) => hero.name === name) !== undefined;
    }

    function heroPower(hero: Hero): number {
        if (hero.heroClass === bonusClass(questType)) {
            return hero.power * 2;
        } else {
            return hero.power;
        }
    }

    function totalPower(): number {
        return ownParty.reduce((sum: number, hero: Hero) => sum + heroPower(hero), 0);
    }

    function canHire(hero: Hero): boolean {
        if (gold < hero.cost) {
            return false;
        }
        if (inParty(hero.name)) {
            return false;
        }
        if (ownParty.length >= maxPartySize) {
            return false;
        } else {
            return true
        }
    }
    return {ok: true, value: {
        getGold(): number { 
            return gold;
        },
        getParty(): Hero[] {
            return ownParty.slice(0, ownParty.length);
        },
        getQuestType(): QuestType {
            return questType;
        },
        getQuestDifficulty(): number {
            return questDifficulty(questsWon);
        },
        getQuestsWon(): number {
            return questsWon;
        },
        getAttemptsLeft(): number {
            return attemptsLeft;
        },
        affordableHeroes(): Hero[] {
            return tavern().filter(
                (hero: Hero) => canHire(hero)
            );
        },
        partyPower(): number {
            return totalPower();
        },
        winChance(): number {
            return totalPower() * 100 / questDifficulty(questsWon);
        },
        recruit(heroName: string): Result<Guild, string> {
        const found: Result<Hero, string> = findTavernHero(heroName);
            if(found.ok === false) {
                return found
            }
            if (inParty(found.value.name)) {
                return { ok: false, error: "this hero is already in the party" };
            }
            if (ownParty.length >= maxPartySize) {
                return { ok: false, error: "the party is full" };
            }
            if (gold < found.value.cost) {
                return { ok: false, error: "the guild can't afford this hero" };
            }
            const newParty: Hero[] = ownParty.slice(0, ownParty.length);
            newParty.push(found.value);
            return makeGuild(gold - found.value.cost, newParty, questType, questsWon, attemptsLeft);
        },
        dismiss(heroName: string): Result<Guild, string> {
            const hero: Hero | undefined = ownParty.find((h: Hero) => h.name === heroName);
            if (hero === undefined) {
                return { ok: false, error: "this hero isn't in the party" };
            }
            const newParty: Hero[] = ownParty.filter((h: Hero) => h.name !== heroName);
            const refund: number = Math.floor(hero.cost / 2);
            return makeGuild(gold + refund, newParty, questType, questsWon, attemptsLeft);
        },
        sendOnQuest(chanceRoll: number): Result<Guild, string> {
            if (ownParty.length === 0) {
                return { ok: false, error: "the party is empty" };
            }
            const difficulty: number = questDifficulty(questsWon);

            if (chanceRoll <= totalPower() * 100 / difficulty) {
                return makeGuild(gold + difficulty, [], nextQuestType(questType), questsWon + 1, maxAttempts);
            }
            if (attemptsLeft === maxAttempts) {
                const consolation: number = Math.floor(difficulty * consolationPercent / 100);
                return makeGuild(gold +consolation, ownParty, questType, questsWon, attemptsLeft - 1);
            }
            if(attemptsLeft > 1) {
                return makeGuild(gold, ownParty, questType, questsWon, attemptsLeft - 1);
            }
            const penalty: number = Math.floor(gold * expiryPenaltyPercent / 100);
            return makeGuild(Math.max(0, gold - penalty), ownParty, nextQuestType(questType), questsWon, maxAttempts);
        }
    }};
}
