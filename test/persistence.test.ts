import {mkdtemp, readFile, rm, writeFile} from "node:fs/promises";
import {afterEach, beforeEach, describe, expect, test} from "vitest";
import {Guild, Hero } from "../src/guild";
import {type AppService, loadService, saveGuild} from "../src/server/service";
import { Result } from "../src/result";

let dir: string;
let savePath: string;

beforeEach(async () => {
    dir = await mkdtemp("test-saves-");
    savePath = dir + "/guild.json";
});

afterEach(async () => {
    await rm(dir, {recursive: true, force: true});
});

function names(heroes: Hero[]): string[] {
    return heroes.map((h) => h.getName());
}

async function load(path: string): Promise<AppService> {
    const loaded: Result<AppService, string> = await loadService(path);
    if (loaded.ok === false) {
        throw new Error(loaded.error);
    }
    return loaded.value;
}

describe("loading at startup (story 6)", () => {
    test("no save file creates a new guild", async () => {
        const service: AppService = await load(savePath);
        expect(service.guild.getGold()).to.equal(100);
        expect(service.guild.getParty()).to.deep.equal([]);
        expect(service.guild.getQuestType()).to.equal("banditRaid");
        expect(service.guild.getAttemptsLeft()).to.equal(3);
        expect(service.guild.getQuestsWon()).to.equal(0);
    });
    test("save file with a guild loads that guild", async () => {
        await writeFile(savePath, JSON.stringify({gold: 50, party: ["Knight"], questType: "cursedRuins", questsWon: 2, attemptsLeft: 2}));
        const service: AppService = await load(savePath);
        expect(service.guild.getGold()).to.equal(50);
        expect(names(service.guild.getParty())).to.deep.equal(["Knight"]);
        expect(service.guild.getQuestType()).to.equal("cursedRuins");
        expect(service.guild.getAttemptsLeft()).to.equal(2);
        expect(service.guild.getQuestsWon()).to.equal(2);
        expect(service.guild.getQuestDifficulty()).to.equal(80);
    })
    test("save file with invalid JSON is refused", async () => {
        await writeFile(savePath, "this is not json")
        const loaded: Result<AppService, string> = await loadService(savePath);
        expect(loaded.ok).to.equal(false);
        expect(await readFile(savePath, "utf8")).to.equal("this is not json");
    })
    test("save file with five heroes is refused", async () => {
        const five: string[] = ["Knight", "Scholar", "Apprentice", "Squire", "Paladin"]
        await writeFile(savePath, JSON.stringify({gold: 50, party: five, questType: "banditRaid", questsWon: 0, attemptsLeft: 3}));
        const loaded: Result<AppService, string> = await loadService(savePath);
        expect(loaded.ok).to.equal(false)
    })
})

describe("saving (story 5)", () => {
    test("saved guild is what a fresh service loads", async () => {
        const service: AppService = await load(savePath);
        const recruited: Result<Guild, string> = service.guild.recruit("Knight");
        if (recruited.ok === false) {
            throw new Error(recruited.error);
        }
        const saved: Result<void, string> = await saveGuild(service, recruited.value);
        expect(saved.ok).to.equal(true);

        const restarted: AppService = await load(savePath);
        expect(restarted.guild.getGold()).to.equal(50);
        expect(names(restarted.guild.getParty())).to.deep.equal(["Knight"]);
    })
    test("when the file cannot be written, the guild is not saved so service keeps old guild", async () => {
        const service: AppService = await load(savePath);
        service.savePath = dir 
        const saved: Result<void, string> = await saveGuild(service, new Guild(50, [], "banditRaid", 0, 3));
        expect(saved.ok).to.equal(false);
        expect(service.guild.getGold()).to.equal(100);
    })
});