import { dismissHero, type FetchLike, getAffordable, getGuild, getHall, getTavern, type GuildView, goOnQuest, type HeroView, hireHero, retire,} from "./client/api";
import { requireElement } from "./dom";
import type { Result } from "./result";
import { chanceText, dismissMessage, favouredText, hallLines, heroLabel, hireMessage, questLine, questMessage,} from "./view/guild";

/**
 * guild master main page
 */
export class GuildPage {
    private readonly gold: HTMLElement;
    private readonly quest: HTMLElement
    private readonly favoured: HTMLElement;
    private readonly power: HTMLElement;
    private readonly chance: HTMLElement;
    private readonly party: HTMLElement;
    private readonly tavern: HTMLElement;
    private readonly affordable: HTMLElement;
    private readonly hall: HTMLElement;
    private readonly message: HTMLElement;
    private readonly questButton: HTMLButtonElement;
    private readonly retireButton: HTMLButtonElement;
    private readonly nameInput: HTMLInputElement;
    private readonly hireByName: HTMLButtonElement;
    private readonly dismissByName: HTMLButtonElement;
    private readonly fetchLike: FetchLike;
    private guild: GuildView | undefined = undefined

    public constructor(document: Document, fetchLike: FetchLike) {
        this.gold = requireElement<HTMLElement>(document, "#gold");
        this.quest = requireElement<HTMLElement>(document, "#quest");
        this.favoured = requireElement<HTMLElement>(document, "#favoured");
        this.power = requireElement<HTMLElement>(document, "#power");
        this.chance = requireElement<HTMLElement>(document, "#chance");
        this.party = requireElement<HTMLElement>(document, "#party");
        this.tavern = requireElement<HTMLElement>(document, "#tavern");
        this.affordable = requireElement<HTMLElement>(document, "#affordable");
        this.hall = requireElement<HTMLElement>(document, "#hall");
        this.message = requireElement<HTMLElement>(document, "#message");
        this.questButton = requireElement<HTMLButtonElement>(document, "#quest-button");
        this.retireButton = requireElement<HTMLButtonElement>(document, "#retire-button");
        this.nameInput = requireElement<HTMLInputElement>(document, "#hero-name");
        this.hireByName = requireElement<HTMLButtonElement>(document, "#hire-by-name");
        this.dismissByName = requireElement<HTMLButtonElement>(document, "#dismiss-by-name");
        this.fetchLike = fetchLike;
    }

    /**
     * connectes the buttons and shows the savewd guild, tavern and hall of fame
     * 
     * @returns {Promise<void>} a promise that resolves when the page is fully loaded
     */
    public async start(): Promise<void> {
        this.questButton.addEventListener("click", async (): Promise<void> => {
            await this.goQuesting();
        });
        this.retireButton.addEventListener("click", async (): Promise<void> => {
            await this.retireGuild();
        });
        this.hireByName.addEventListener("click", async (): Promise<void> => {
            await this.hire(this.nameInput.value.trim());
        });
        this.dismissByName.addEventListener("click", async (): Promise<void> => {
            await this.dismiss(this.nameInput.value.trim());
        });
        await this.refresh()
    }

    /**
     * loads the guild
     */
    private async refresh(): Promise<void> {
        const answers: [
            Result<GuildView, string>,
            Result<HeroView[], string>,
            Result<HeroView[], string>,
            Result<number[], string>
        ] = await Promise.all([
            getGuild(this.fetchLike),
            getTavern(this.fetchLike),
            getAffordable(this.fetchLike),
            getHall(this.fetchLike)
        ]);
        const guild: Result<GuildView, string> = answers[0];
        const tavern: Result<HeroView[], string> = answers[1];
        const affordable: Result<HeroView[], string> = answers[2];
        const hall: Result<number[], string> = answers[3];
        if (guild.ok === false) {
            this.showError(guild.error);
            return;
        }
        if (tavern.ok === false) {
            this.showError(tavern.error);
            return;
        }
        if (affordable.ok === false) {
            this.showError(affordable.error);
            return;
        }
        if (hall.ok === false) {
            this.showError(hall.error);
            return;
        }
        this.guild = guild.value;
        this.showGuild(guild.value);
        this.showHeroes(this.tavern, tavern.value, "Hire", "The tavern is empty.", async (name: string) => { await this.hire(name)})
        this.showAffordable(affordable.value);
        this.showHall(hall.value);
    }

    /**
     * Hires a herothen redraws the page
     * 
     * @pram name the name of the hero to hire
     * @returns {Promise<void>} a promise that resolves when the page is fully loaded
     */
    private async hire(name: string): Promise<void> {
        const before: GuildView | undefined = this.guild;
        const hired: Result<GuildView, string> = await hireHero(this.fetchLike, name);
        if (hired.ok === false) {
            this.showError(hired.error);
            return;
        }
        if (before !== undefined) {
            this.showInfo(hireMessage(name, before, hired.value));
        }
        await this.refresh();
    }

    /**
     * Dismissing a hero then redraws the page
     * 
     * @pram name the name of the hero to dismiss
     * @returns {Promise<void>} a promise that resolves when the page is fully loaded
     */
    private async dismiss(name: string): Promise<void> {
        const before: GuildView | undefined = this.guild;
        const dismissed: Result<GuildView, string> = await dismissHero(this.fetchLike, name);
        if (dismissed.ok === false) {
            this.showError(dismissed.error);
            return;
        }
        if (before !== undefined) {
            this.showInfo(dismissMessage(name, before, dismissed.value));
        }
        await this.refresh();
    }

    /**
     * Rolls the dice and sends the party on the quest, then redraws the page
     * 
     * @returns {Promise<void>} a promise that resolves when the page is fully loaded
     */
    private async goQuesting(): Promise<void> {
        const roll: number = rollDice();
        const before: GuildView | undefined = this.guild;
        const quested: Result<GuildView, string> = await goOnQuest(this.fetchLike, roll);
        if (quested.ok === false) {
            this.showError(quested.error);
            return;
        }
        if (before !== undefined) {
            this.showInfo(questMessage(roll, before, quested.value));
        }
        await this.refresh();
    }
    
    /**
     * Retires the guild and starts a new one, then redraws the page
     * 
     * @returns {Promise<void>} a promise that resolves when the page is fully loaded
     */
    private async retireGuild(): Promise<void> {
        const before: GuildView | undefined = this.guild;
        const retired: Result<GuildView, string> = await retire(this.fetchLike);
        if (retired.ok === false) {
            this.showError(retired.error);
            return;
        }
        if (before !== undefined) {
            this.showInfo("Your guild retired after winning " + before.questsWon + " quests. A new guild begins.");
        }
        await this.refresh();
    }

    /**
     * Shows the guild's gold, quest, power, chance to win, and the party's heroes
     * 
     * @param {GuildView} guild the guild to show
     * @returns {void} nothing
     */
    private showGuild(guild: GuildView): void {
        this.gold.textContent = guild.gold + " gold";
        this.quest.textContent = questLine(guild);
        this.favoured.textContent = favouredText(guild.questType);
        this.power.textContent = "Party power " + guild.partyPower;
        this.chance.textContent = chanceText(guild.winChance);
        this.showHeroes(this.party, guild.party, "Dismiss", "The party is empty.", async (name: string) => { await this.dismiss(name)});
    }

    /**
     * Replaces a list's items with one per hero, each with a button
     * 
     * @param {HTMLElement} list the list to fill
     * @param {HeroView[]} heroes the heroes to show
     * @param {string} buttonText the text for each hero's button
     * @param {string} emptyText the text to show if there are no heroes
     * @param {(name: string) => Promise<void>} onClick the action to take when a hero's button is clicked
     */
    private showHeroes(list: HTMLElement, heroes: HeroView[], buttonText: string, emptyText: string, onClick: (name: string) => Promise<void>): void {
        list.replaceChildren();
        if (heroes.length === 0) {
            const item: HTMLElement = list.ownerDocument.createElement("li");
            item.textContent = emptyText;
            list.appendChild(item);
            return;
        }
        for (const hero of heroes) {
            const item: HTMLElement = list.ownerDocument.createElement("li");
            const label: HTMLElement = list.ownerDocument.createElement("span");
            label.textContent = heroLabel(hero);
            const button: HTMLButtonElement = list.ownerDocument.createElement("button");
            button.textContent = buttonText;
            button.addEventListener("click", async (): Promise<void> => {
                await onClick(hero.name);
            });
            list.appendChild(item);
            item.appendChild(label);
            item.appendChild(button);
        }
    }

    /**
     * Shows which heroes the guild can hire right now
     * 
     * @param {HeroView[]} heroes the heroes to show
     * @returns {void} nothing
     */
    private showAffordable(heroes: HeroView[]): void {
        if (heroes.length === 0) {
            this.affordable.textContent = "You can't hire anyone right now.";
            return
        }
        const names: string[] = heroes.map((hero: HeroView) => hero.name );
        this.affordable.textContent = "You can hire: " + names.join(", ");
    }

    /**
     * Shows the hall of fame
     * 
     * @param {number[]} entries the hall of fame to show
     * @returns {void} nothing
     */
    private showHall(entries: number[]): void {
        this.hall.replaceChildren();
        const lines: string[] = hallLines(entries);
        if (lines.length === 0) {
            const item: HTMLElement = this.hall.ownerDocument.createElement("li");
            item.textContent = "No retired guilds yet.";
            this.hall.appendChild(item);
            return;
        }
        for (const line of lines) {
            const item: HTMLElement = this.hall.ownerDocument.createElement("li");
            item.textContent = line;
            this.hall.appendChild(item);
        }
    }

    /**
     * shows an error in the message
     * 
     * @param {string} text the error to show
     * @returns {void} nothing
     */
    private showError(text: string): void {
        this.message.textContent = text
        this.message.className = "error";
    }

    /**
     * shows the outcome of an action in the message
     * 
     * @param {string} text the info to show
     * @returns {void} nothing
     */
    private showInfo(text: string): void {
        this.message.textContent = text
        this.message.className = "info";
    }
}

/**
 * rolls a number between 1 and 100, inclusive
 * 
 * @returns {number} a number between 1 and 100, inclusive
 */
function rollDice(): number {
    return Math.floor(Math.random() * 100) + 1;
}
