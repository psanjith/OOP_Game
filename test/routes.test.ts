import {mkdtemp, readFile, writeFile, rm} from "node:fs/promises";
import {afterEach, beforeEach, describe, expect, test} from "vitest";
import { dispatch } from "../src/server/framework/router";
import { routes } from "../src/server/routes";
import { type AppService, loadService } from "../src/server/service";
import { Result } from "../src/result";

let dir: string;
let savePath: string;

beforeEach(async () => {
    dir = await mkdtemp("test-saves-");
    savePath = dir + "/guild.json";
});

afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
});

async function start(): Promise<AppService> {
    const loaded: Result<AppService, string> = await loadService(savePath, dir + "/hall.json");
    if (loaded.ok === false) {
        throw new Error(loaded.error);
    }
    return loaded.value;
}

async function saveFile(gold: number, party: string[], questType: string, questsWon: number, attemptsLeft: number): Promise<void> {
    await writeFile(
        savePath,
        JSON.stringify({ gold, party, questType, questsWon, attemptsLeft }),
    );
}

describe("Story 1: browse the tavern", () => {
    test("GET /tavern returns the tavern heroes", async () => {
        const service: AppService = await start();
        const response = await dispatch(routes, service, "GET", "/tavern", undefined);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.length(3);
        expect(response.body).to.deep.include({ name: "Scholar", heroClass: "healer", power: 12, cost: 15 });
    });

    test("GET /guild/affordable with 50 gold returns Squire, Scholar, and Knight", async () => {
        await saveFile(50, [], "banditRaid", 0, 3);
        const service: AppService = await start();
        const response = await dispatch(routes, service, "GET", "/guild/affordable", undefined);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.length(3)
        expect(response.body).to.deep.equal([
            { name: "Squire", heroClass: "warrior", power: 10, cost: 15 },
            { name: "Scholar", heroClass: "healer", power: 12, cost: 15 },
            { name: "Knight", heroClass: "warrior", power: 30, cost: 50 },
        ]);
    })

    test("GET /tavern/Dragon is a 404 with an error body", async () => {
        const service: AppService = await start();
        const response = await dispatch(routes, service, "GET", "/tavern/Dragon", undefined);
        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
    });
})

describe("Story 2: hire a hero", () => {
    test("hiring the Knight with 100 gold leaves 50 gold and the knight in the party", async () => {
        const service: AppService = await start();
        const response = await dispatch(routes, service, "POST", "/guild/party", {name: "Knight"});
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property("gold", 50);
        expect(response.body).to.have.property("party").that.deep.includes({ name: "Knight", heroClass: "warrior", power: 30, cost: 50 });
    });

    test("hiring the Knight with 40 is a 409", async () => {
        await saveFile(40, [], "banditRaid", 0, 3);
        const service: AppService = await start();
        const response = await dispatch(routes, service, "POST", "/guild/party", {name: "Knight"})
        expect(response.status).to.equal(409);
        expect(response.body).to.have.property("error").that.is.a("string");
    });

    test("hiring a non-existent hero is a 404", async () => {
        const service: AppService = await start();
        const response = await dispatch(routes, service, "POST", "/guild/party", {name: "Dragon"})
        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
    });

    test("a body without a name is a 400", async () => {
        const service: AppService = await start();
        const response = await dispatch(routes, service, "POST", "/guild/party", {notName: "Knight"})
        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
    });
})

describe("Story 3: dismiss a hero", () => {
    test("dismissing the Knight refunds 25 gold", async () => {
        await saveFile(20, ["Squire", "Knight"], "banditRaid", 0, 3);
        const service: AppService = await start();
        const response = await dispatch(routes, service, "DELETE", "/guild/party/Knight", undefined);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property("gold", 45);
        expect(response.body).to.have.property("party").that.has.length(1)
    })

    test("dismissing a hero not in the party is a 404", async () => {
        const service: AppService = await start();
        const response = await dispatch(routes, service, "DELETE", "/guild/party/Scholar", undefined);
        expect(response.status).to.equal(404);
        expect(response.body).to.have.property("error").that.is.a("string");
    })
})

describe("Story 4: send the party on a quest", () => {
    test("GET /guild shows a party power of 42 and a 70% chance on a bandit raid", async () => {
        await saveFile(100, ["Knight", "Scholar"], "banditRaid", 0, 3);
        const service: AppService = await start();
        const response = await dispatch(routes, service, "GET", "/guild", undefined);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property("partyPower", 42);
        expect(response.body).to.have.property("winChance", 70);
    })

    test("a roll of 70 wins: gold 160, empty party, 1 quest won, a monster hunt next", async () => {
        await saveFile(100, ["Knight", "Scholar"], "banditRaid", 0, 3);
        const service: AppService = await start();
        const response = await dispatch(routes, service, "POST", "/guild/quest", {roll: 70});
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property("gold", 160);
        expect(response.body).to.have.property("party").that.has.length(0);
        expect(response.body).to.have.property("questsWon", 1);
        expect(response.body).to.have.property("questType", "monsterHunt");
    })

    test("a roll outside 1 to 100 is a 400", async () => {
        await saveFile(100, ["Knight", "Scholar"], "banditRaid", 0, 3);
        const service: AppService = await start();
        const response = await dispatch(routes, service, "POST", "/guild/quest", {roll: 101});
        expect(response.status).to.equal(400);
        expect(response.body).to.have.property("error").that.is.a("string");
    })
})

describe("Story 5: save my progress", () => {
    test("after hiring the Knight, a restarted service still has him", async () => {
        const service: AppService = await start();
        await dispatch(routes, service, "POST", "/guild/party", {name: "Knight"});
        const restarted: AppService = await start();
        const response = await dispatch(routes, restarted, "GET", "/guild", undefined);
        expect(response.body).to.have.property("gold", 50);
        expect(response.body).to.have.property("party").that.has.length(1);
    })

    test("a refused hire is a 409 and does not change the save file", async () => {
        await saveFile(40, [], "banditRaid", 0, 3);
        const before: string = await readFile(savePath, "utf8");
        const service: AppService = await start();
        const response = await dispatch(routes, service, "POST", "/guild/party", {name: "Knight"})
        expect(response.status).to.equal(409);
        expect(await readFile(savePath, "utf8")).to.equal(before);
    })
})

describe("Story 6: load my progress", () => {
    test("a restored guild is what GET /guild returns", async () => {
        await saveFile(50, ["Knight"], "cursedRuins", 2, 2);
        const service: AppService = await start();
        const response = await dispatch(routes, service, "GET", "/guild", undefined);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property("gold", 50);
        expect(response.body).to.have.property("questType", "cursedRuins");
        expect(response.body).to.have.property("questsWon", 2);
        expect(response.body).to.have.property("attemptsLeft", 2);
        expect(response.body).to.have.property("questDifficulty", 80);
    })

    test("hiring the Knight again after he was restored is a 409", async () => {
        await saveFile(100, ["Knight"], "banditRaid", 2, 2);
        const service: AppService = await start();
        const response = await dispatch(routes, service, "POST", "/guild/party", {name: "Knight"})
        expect(response.status).to.equal(409);
        expect(response.body).to.have.property("error").that.is.a("string");
    })
})

describe("Story 8: hire from a changing tavern", () => {
    test("GET /tavern on a new guild offers the Squirem Scholar, and Knight", async () => {
        const response = await dispatch(routes, await start(), "GET", "/tavern", undefined);
        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal([
            { name: "Squire", heroClass: "warrior", power: 10, cost: 15 },
            { name: "Scholar", heroClass: "healer", power: 12, cost: 15 },
            { name: "Knight", heroClass: "warrior", power: 30, cost: 50 },
        ]);
    })
    
    test("POST /guild/party with a hero not offered this quest is a 409", async () => {
        const response = await dispatch(routes, await start(), "POST", "/guild/party", {name: "Paladin"});
        expect(response.status).to.equal(409);
        expect(response.body).to.have.property("error").that.is.a("string");
    })
})