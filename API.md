# Guild Master API

Guild Master Backend manages one guild: its gold, its party of heroes, and the quest it currently faces. Every request and response body is JSON. Every failure response has the body { "error": "<message>" }. The guild and the hall of fame are saved to disk after every request that changes them, and loaded again when the server starts

## Shapes

### a Hero:
`{ name: string, heroClass: "warrior" | "mage" | "healer", power: number, cost: number }`

### a Guild:
`{ gold: number, party: Hero[], questType: "banditRaid" | "monsterHunt" | "cursedRuins" | "plagueVillage", questDifficulty: number, questsWon: number, attemptsLeft: number, partyPower: number, winChance: number }`

### a Hall of Fame:
`number[]`

### GET /health

Reports that the server is running

* Parameters: none
* Success: `200` with `{ ok: true, service: string}`.
* Errors:
    * none

### GET /tavern

Lists the heroes the tavern offeres for the current quest. The offer is three of six hereos, and it changes only when the guild wins a quest. A loss or an expired quest keeps the same three.(story 8)

* Parameters: none
* Success: `200` with `Hero[]`, the three offered hereos in tavern order: A new guild has the Squire, Scholar, and Knight offered
* Errors:
    * none

### GET /tavern/:name

Returns one tavern hero for teh current quest(story 1 and 8)

* Parameters: `name` (path), the hero's name
* Success: `200` with a `Hero`.
* Errors:
    * `404` `{ error: "the tavern has no hero named <name> this quest" }` when no tavern hero has that name.

### GET /guild

Returns the guild including its party's power and chance of winning the current quest(story 4 and 6)

* Parameters: none
* Success: `200` with a `Guild`.
* Errors:
    * none

### GET /guild/affordable

Returns the tavern heroes offered this quest that the guild could hire right now(those that are affordable and not in the party already). The list is empty when the party is full(story 1 and 8)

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
    * `409` `{ error: "this hero is not offered by the tavern" }` when the hero exists but the tavern isn't offering them this quest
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

### POST /guild/retire

Retires the guild and starts a new one. The retired guild's quests won are recorded in the hall of fame, unless it won none(story 7)

* Parameters: none
* Body: none
* Success: `200` with the new `Guild`: 100 gold, empty party, a bandit raid quest, 0 quests won, 3 attemtps left. The hall of fame keeps the 5 best runs(highest first)
* Errors:
    * `409` `{error: "this guild is brand new, so there is nothing to retire"}` when the guild is unchanged from a new guild. Nothing changes
    * `500` `{ error: "could not write <file>: <reason>" }` when the guild or hall of fame could not be saved. The guild and hall stay unchanged

### GET /hall

Returns the hall of fame: the quests won by the best retired guilds (story 7)

* Parameters: none
* Success: `200` with a `Hall of Fame`, at most 5 entries, highest first. An empty list when no guild with a win has been retired.
* Errors:
    * none

