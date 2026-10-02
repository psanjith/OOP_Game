import {Result} from "./result.js";

// classes of heroes
export type HeroClass = "Warrior" | "Mage" | "Healer";

// a hero who can be hired from the tavern.

export type Hero = {
    name: string; // name cannot be ""
    heroClass: HeroClass;
    power: number; // whole number >= 1
    cost: number; // whole number >= 0
}

/** 
 * Creates a hero
 * 
 * precondition: power and cost are whole numbers
 
@param {HeroClass} heroClass the hero's class
@param {string} name the hero's name
@param {number} power the hero's power that they add to the party
@param {number} cost the cost of hiring the hero(in gold)
@returns {Result<Hero, string>} a Result containing the hero if successful, or an error message if not
*/
export function createHero(heroClass: HeroClass, name: string, power: number, cost: number): Result<Hero, string> {
        return { ok: false, error: "Name cannot be empty" };
    }

/** 
 * Returns the heroes in the tavern
 * 
 * @returns {Hero[]} an array of the heroes in the tavern
 */
export function tavern(): Hero[] {
    return [{name: "", heroClass: "Warrior", power: 1, cost: 0}];
}






