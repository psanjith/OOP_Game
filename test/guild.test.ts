import { assertOk, checkExpect, describe, test } from "@ubccpsc/210-toolkit/testing";
import {type Guild, type Hero, makeGuild, tavern} from "../src/guild";

const squire: Hero = { name: "Squire", heroClass: "warrior", power: 10, cost: 15 };
const scholar: Hero = { name: "Scholar", heroClass: "healer", power: 12, cost: 15 };
const apprentice: Hero = { name: "Apprentice", heroClass: "mage", power: 15, cost: 25 };
const knight: Hero = { name: "Knight", heroClass: "warrior", power: 30, cost: 50 };

const knightAndScholar: Hero[] = [knight, scholar];
const fullParty: Hero[] = [squire, scholar, apprentice, knight];

// to check when no class power is doubled
function banditRaidGuild(gold: number, party: Hero[], attemptsLeft: number): Guild {
    return assertOk(makeGuild(gold, party, "banditRaid", 0, attemptsLeft));
}

// to check when healer class power is doubled
function plagueVillageGuild(gold: number, party: Hero[], attemptsLeft: number): Guild {
    return assertOk(makeGuild(gold, party, "plagueVillage", 0, attemptsLeft));
}

function names(heroes: Hero[]): string[] {
    return heroes.map((hero) => hero.name);
}

describe("tavern", () => {
    test(
        "returns the heroes in the tavern", 
        checkExpect(()=> names(tavern()), ["Squire", "Scholar", "Apprentice", "Knight", "Paladin", "Sorceress"])
    );

    test(
        "the power,cost, and class of the heroes in the tavern",
        checkExpect(()=> tavern()[1], { name: "Scholar", heroClass: "healer", power: 12, cost: 15 })
    );
});

describe("affordableHeroes", () => {
    test(
        "with 50 gold and an empty party, the affordable heroes are Squire, Scholar, Apprentice. and Knight", 
        checkExpect(()=> names(banditRaidGuild(50, [], 3).affordableHeroes()), ["Squire", "Scholar", "Apprentice", "Knight"])
    );

    test(
        "with 50 gold and a knight in the party, the affordable heroes are Squire, Scholar, and Apprentice",
        checkExpect(()=> names(banditRaidGuild(50, [knight], 3).affordableHeroes()), ["Squire", "Scholar", "Apprentice", "Knight"])
    );

    test(
        "with 5 gold, no heroes are affordable",
        checkExpect(()=> names(banditRaidGuild(5, [], 3).affordableHeroes()), [])
    );
});

describe("partyPower", () => {
    test(
        "for a bandit raid, a party with knight and scholar has a power of 42 (30 + 12)", 
        checkExpect(()=> banditRaidGuild(0, knightAndScholar, 3).partyPower(), 42)
    );

    test(
        "for a plague village, a party with knight and scholar has a power of 54 (30 + 24)", 
        checkExpect(()=> plagueVillageGuild(0, knightAndScholar, 3).partyPower(), 54)
    );

    test(
        "empty party has a power of 0", 
        checkExpect(()=> banditRaidGuild(0, [], 3).partyPower(), 0)
    );
});

describe("winChance", () => {
    test(
        "a knight and scholar party has a 70% chance agains a difficulty 60 quest", 
        checkExpect(()=> banditRaidGuild(0, knightAndScholar, 3).winChance(), 70)
    );

    test(
        "a knight and scholar party has a 90% chance agains a difficulty 60 quest that favours healers", 
        checkExpect(()=> plagueVillageGuild(0, knightAndScholar, 3).winChance(), 90)
    );

    test(
        "empty party has a chance of 0%", 
        checkExpect(()=> banditRaidGuild(0, [], 3).winChance(), 0)
    );
});

describe("recruit", () => {
    test(
        "hiring a golem doesn't work", 
        checkExpect(()=> banditRaidGuild(100, [], 3).recruit("Golem"), 
        {ok: false, error: "Hero not found"})
    );

    test(
        "hiring a knight puts them in the party", 
        checkExpect(()=> names(assertOk(banditRaidGuild(100, [], 3).recruit("Knight")).getParty()), ["Knight"])
    );

    test(
        "hiring a knight with enough gold reduces the guild's gold by the knight's cost", 
        checkExpect(()=> assertOk(banditRaidGuild(100, [], 3).recruit("Knight")).getGold(), 50)
    );

    test(
        "hiring a knight with exactly enough gold reduces the guild's gold to 0", 
        checkExpect(()=> assertOk(banditRaidGuild(50, [], 3).recruit("Knight")).getGold(), 0)
    );

    test(
        "hiring a knight wihtout enough gold", 
        checkExpect(()=> banditRaidGuild(49, [], 3).recruit("Knight"), 
        {ok: false, error: "Not enough gold to hire Knight"})
    ); 

    test(
        "hiring the same hero twice doesn't work", 
        checkExpect(()=> banditRaidGuild(100, [knight], 3).recruit("Knight"), 
        {ok: false, error: "Knight is already in the party"})
    );

    test(
        "hiring a fifth hero doesn't work", 
        checkExpect(()=> banditRaidGuild(100, fullParty, 3).recruit("Palading"), 
        {ok: false, error: "the party is full"})
    );
});

describe("dismiss", () => {
    test(
        "dismissing a hero from a party with only that hero", 
        checkExpect(()=> 
            assertOk(banditRaidGuild(50, [knight], 3).dismiss("Knight")).getParty().length, 0)
    );

    test(
        "dismissing a knight adds 25 gold to the guild's gold", 
        checkExpect(()=> 
            assertOk(banditRaidGuild(50, [knight], 3).dismiss("Knight")).getGold(), 75)
    );

    test(
        "dismissing a scholar adds 7 gold to the guild's gold", 
        checkExpect(()=> 
            assertOk(banditRaidGuild(50, [scholar], 3).dismiss("Scholar")).getGold(), 57)
    );

    test(
        "dismissing someone not in the party doesn't work", 
        checkExpect(()=> 
            banditRaidGuild(50, [knight], 3).dismiss("Scholar"), 
            {ok: false, error: "Scholar is not in the party"})
    );

    test(
        "dismissing from an empty party doesn't work", 
        checkExpect(()=> 
            banditRaidGuild(50, [], 3).dismiss("Knight"), 
            {ok: false, error: "Knight is not in the party"})
    );
});

function firstLoss(): Guild {
    return assertOk(banditRaidGuild(100, knightAndScholar, 3).sendOnQuest(71));
}

function secondLoss(): Guild {
    return assertOk(banditRaidGuild(100, knightAndScholar, 2).sendOnQuest(71));
}

function expired(): Guild {
    return assertOk(banditRaidGuild(100, knightAndScholar, 1).sendOnQuest(71));
}

function win(): Guild {
    return assertOk(banditRaidGuild(100, knightAndScholar, 3).sendOnQuest(70));
}

describe("sendOnQuest", () => {
    test(
        "winning on the first attempt(100 + 60 = 160 gold)", 
        checkExpect(()=> 
            win().getGold(), 160)
    );
    
    test(
        "after a win the party disbands", 
        checkExpect(()=> 
            win().getParty().length, 0)
    );

    test(
        "after a win the quest type changes to the next quest type", 
        checkExpect(()=> 
            win().getQuestType(), "monsterHunt")
    );

    test(
        "after a win the quest difficulty increases by 10", 
        checkExpect(()=> 
            win().getQuestDifficulty(), 70)
    );

    test(
        "empty party can't go on a quest", 
        checkExpect(()=> 
            banditRaidGuild(100, [], 3).sendOnQuest(1),
            {ok: false, error: "the party is empty"})
    );
});

