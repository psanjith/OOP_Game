import type { GuildView, HeroView}  from "../client/api";
import { bonusClass, type HeroClass, type QuestType } from "../guild";

// View functions

/**
 * name of a quest type
 * 
 * @param {QuestType} questType the quest type
 * @returns {string} the name of the quest type
 */
export function questName(questType: QuestType): string {
    if (questType === "banditRaid") {
        return "Bandit Raid";
    } else if (questType === "monsterHunt") {
        return "Monster Hunt";
    } else if (questType === "cursedRuins") {
        return "Cursed Ruins";
    } else{
        return "Plague Village";
    }
}

/**
 * which class the quest favours
 * @param {QuestType} questType the quest type
 * @returns {string} "No class is favoured", or "Warriors count double", or "Mages count double", or "Healers count double"
 */
export function favouredText(questType: QuestType): string {
    const favoured: HeroClass | null = bonusClass(questType);
    if (favoured === "warrior") {
        return "Warriors count double";
    } else if (favoured === "mage") {
        return "Mages count double";
    } else if (favoured === "healer") {
        return "Healers count double";
    } else {
        return "No class is favoured";
    }
}

/**
 * current quest
 * 
 * @param {GuildView} guild the guild
 * @returns {string} a description of the current quest
 */
export function questLine(guild: GuildView): string {
    let attempts: string = guild.attemptsLeft + " attempts left"
    if (guild.attemptsLeft === 1){
        attempts = "1 attempt left"
    }
    return questName(guild.questType) + ", difficulty " + guild.questDifficulty + ", " + attempts;
}

/**
 * the party's chance of winning,
 * 
 * @param {number} winChance the party's chance of winning, as a percentage
 * @returns {string} the party's chance of winning as a string, e.g. "70% chance of winning" or "Certain win" at 100%
 */
export function chanceText(winChance: number): string {
    if (winChance === 100) {
        return "Certain win";
    } else {
        return Math.floor(winChance) + "% chance of winning";
    }
}

/**
 * One hero's description
 * 
 * @param {HeroView} hero the hero
 * @returns {string} a description of the hero, e.g. "Knight (warrior, power 30, cost 50 gold)"
 */
export function heroLabel(hero: HeroView): string {
    return hero.name + " (" + hero.heroClass + ", power " + hero.power + ", cost " + hero.cost + " gold)";
}

/**
 * the hall of fame's lines, best run first
 * 
 * @param {number[]} entries the hall of fame, as an array of numbers of quests won
 * @returns {string[]} the hall of fame, as an array of strings, e.g. ["1. 3 quests won", "2. 2 quests won", "3. 1 quest won"]
 */
export function hallLines(entries: number[]): string[] {
    return entries.map((entry:number, index:number) => {
        let quests: string = entry + " quests won";
        if (entry === 1) {
            quests = "1 quest won";
        }
        return (index + 1) + ". " + quests;
    });
}

/**
 * the message after hiring a hero.
 * 
 * @param {string} name the hero's name
 * @param {GuildView} before the guild before hiring
 * @param {GuildView} after the guild after hiring
 * @returns {string} the message after hiring a hero
 */
export function hireMessage(name: string, before: GuildView, after: GuildView): string {
    return "Hired the " + name + " for " + (before.gold - after.gold) + " gold.";
}

/**
 * the message after dismissing a hero.
 * 
 * @param {string} name the hero's name
 * @param {GuildView} before the guild before dismissing
 * @param {GuildView} after the guild after dismissing
 * @returns {string} the message after dismissing a hero
 */
export function dismissMessage(name: string, before: GuildView, after: GuildView): string {
    return "Dismissed the " + name + " and got " + (after.gold - before.gold) + " gold back.";
}

 /**
  * the message after a quest
  * 
  * @param {number} roll the roll of the quest
  * @param {GuildView} before the guild before the quest
  * @param {GuildView} after the guild after the quest
  * @returns {string} the message after a quest
  */
export function questMessage(roll: number, before: GuildView, after: GuildView): string {
    const rolled: string = "You rolled " + roll + ".";
    if(after.questsWon > before.questsWon) {
        return rolled + "Victory! Your guild earned " + (after.gold - before.gold) + " gold. The party has disbanded.";
    } 
    if(after.questType !== before.questType) {
        return rolled + "Defeat. The quest expired and your guild lost " + (before.gold - after.gold) + " gold.";
    }
    if(after.gold > before.gold) {
        return rolled + "Defeat. Your guild recieved " + (after.gold - before.gold) + " consolation gold.";
    }
    return rolled + "Defeat. One attempt remains.";
}

