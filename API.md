# Guild Master API

Guild Master Backend manages one guild: its gold, its party of heroes, and the quest it currently faces. Every request and response body is JSON. Every failure response has the body { "error": "<message>" }. The guild is saved to disk after every request that changes it, and loaded again when the server starts

## Shapes

### a Hero:
`{ name: string, heroClass: "warrior" | "mage" | "healer", power: number, cost: number }`

### a Guild:
`{ gold: number, party: Hero[], questType: "banditRaid" | "monsterHunt" | "cursedRuins" | "plagueVilliage", questDifficulty: number, questsWon: number, attemptsLeft: number, partyPower: number, winChance: number }`

### GET /health

Reports that the server is running

* Parameters: none
* Success: `200` with `{ ok: true, service: string}`.
* Errors:
    * none

### GET /tavern

Returns every hero the tavern offers(story 1)

* Parameters: none
* Success: `200` with `Hero[]`, the six tavern heroes: Squire, Scholar, Apprentice, Knight, Paladin, Sorceress
* Errors:
    * none

### GET /tavern/:name

Returns one tavern hero(story 1)

* Parameters: `name` (path), the hero's name
* Success: `200` with a `Hero`.
* Errors:
    * `404` `{ error: "the tavern has no hero named <name>" }` when no tavern hero has that name.

### GET /guild

Returns the guild including its party's power and chance of winning the current quest(story 4 and 6)

* Parameters: none
* Success: `200` with a `Guild`.
* Errors:
    * none

### GET /guild/affordable

Returns the tavern heroes the guild could hire right now(those that are affordable and not in the party already). The list is empty when the party is full(story 1)

* Parameters: none
* Success: `200` with `Hero[]`.
* Errors:
    * none

### POST /guild/party

Hires a tavern hero into the party, paying their cost(story 2)

* Parameters: none
* Body: `{name: string}`, the tavern hero to hire
* Success: `200` with the new `Guild` and the hired hero is at the end of the party and the guild's gold is reduced by the hero's cost.
* Errors:
    * `400` `{ error: "body must be {name: string}" }` when the body is not an object with a string `name`
    * `404` `{ error: "the tavern has no hero named <name>" }` when no tavern hero has that name
    * `409` `{ error: "this hero is already in the party" }` when the hero is already hired
    * `409` `{ error: "the party is full" }` when the party already has 4 heroes
    * `409` `{ error: "the guild can't afford this hero" }` when the guild has less gold than the hero's cost
    * `500` `{ error: "could not write <file>: <reason>" }` when the guild could not be saved. Guild stays unchanged

### DELETE /guild/party/:name

Dismisses a hero from the party and refunds half their cost, rounded down(story 3)

* Parameters: `name` (path), the hero to dismiss
* Success: `200` with the new `Guild`.
* Errors:
    * `404` `{ error: "no hero named <name> is in the party" }` when no hero with that name is in the party
    * `500` `{ error: "could not write <file>: <reason>" }` when the guild could not be saved. Guild stays unchanged

### POST /guild/quest

Sends the party on the current quest. The client rolls a number from 1 to 100. The quest is won when the roll is at most the guild's `winChance`(story 4)

* Parameters: none
* Body: `{roll: number}`, a whole number from 1 to 100
* Success: `200` with the new `Guild` and changes to the  `Guild ` depend on outcome of the roll: Won: gold increases by the quest difficulty, the party is emptied, `questsWon` increases by 1,  quest type moves to the next quest, and `attemptsLeft` resets to 3. First loss: gold increases by 25% of the difficulty, rounded down, and `attemptsLeft` becomes 2 and the party stays the same. Second Loss: `attemptsLeft` becomes 1, gold and the party stay the same. Third Loss: quest expires, guild loses 25% of its gold rounded down, it keeps its party, moves to the next quest type at the same difficulty, and `attemptsLeft` resets to 3.
* Errors:
    * `400` `{ error: "body must be {roll: number}" }` when the body is not an object with an number `roll`
    * `400` `{ error: "roll must be an integer between 1 and 100" }` when the `roll` is not a whole number from 1 to 100
    * `409` `{ error: "the party is empty" }` when there is no one to send on a quest in the party
    * `500` `{ error: "could not write <file>: <reason>" }` when the guild could not be saved. Guild stays unchanged