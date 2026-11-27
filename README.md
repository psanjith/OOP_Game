# Guild Master RGP strategy game

This file is where you will capture details about your 210 project. 

### Project Specification

The project specifications can be found in [ELMS](https://elms.ltic.ubc.ca/#/2026w1/cpsc-210/project).

### Repository Mechanics

The mechanics of working with this repository can be found in [DEV.md](DEV.md).

For Phase 1 you will mainly edit this file and add new model files to your `src/` directory and test files in your `test/` directory.Most of the provided files will be used in Phase 2 and Phase 3 (specifically the Framework files, described in [FRAMEWORK.md](FRAMEWORK.md)). 

Strategy game about running an adventurers guild. The game initially starts the player with a set amount of gold and an initial quest with a random difficulty within a set range. The guildmaster(player) assigns heroes that are a part of the guild to send off on the quest(a party of up to four). The heroes have their own class, an attack value, and a cost. Each quest has a chance of favouring a class whose value is doubled. Winning is rewarded with gold in proportion to the difficulty of the quest and the heroes take their pay and disband after the quest. If the party loses they stay in their party, you are paid consolation reward after your first loss of each quest to hire more help. Heroes can also be dismissed and you earn half of their hiring cost. Each quest has three attempts before it expires and the quest is considered a loss and you lose a portion of your total gold. The game is an infinitely long loop and the difficulty increases every quest but you can upgrade your guild with gold.

The game is meant for people that want to enjoy a resource-management and strategy rpg that doesn’t require a lot of attention.

## User Interview

I interviewd a friend with lots of exposure to role-playing games.
I learned that making a quest completable solely by checking to see if the party’s power was greater than the quests difficulty would make gameplay redundant.
Fix: The party’s power is divided by the quest’s difficulty giving a percentage chance of winning(a roll decided the outcome).

## User Stories

### Story 1: Browse heroes
#### Statement

> As the guildmaster, I want to see what heroes are available so that I can hire them for the current quest.

#### Success Criteria

* Given a guild when I ask which heroes I can view then I am shown the heroes that are offered for the current quest and their class, power, and cost.
* Given a guild with 50 gold and an empty party when I ask whom I can recruit, then I can recruit members whose individual cost is less than or equal to 50
* Given a guild with 50 gold and a party that contains a hero(knight), when I ask whom I can recruit, I can recruit all heroes whose total cost comes out to less than or equal to 50 but not another knight.
* Given a guild with 5 gold, when I ask which heroes I can afford, I get an empty result.

#### Error Criteria

* Given a guild, when I try to recruit a “Golem”, then the operation reports an error outcome because there is no such hero in the guild.

### Story 2: Hire a hero
#### Statement

> As a guild master, I want to hire a hero for a party to attempt the current quest.

#### Success Criteria

* Given a guild with 100 gold and an empty party, when I hire a knight(cost 50), the party contains the knight and the guild has 50 gold.
* Given a guild with 50 gold, when I hire a knight, then the party contains the knight and the guild has 0 gold.
* Given a guild whose party has three heroes, when I hire another hero, the party has four heroes.

#### Error Criteria

* Given a guild with 40 gold, when I hire the knight(cost 50), then the operation reports an error outcome because I cannot afford the knight and the party and guild’s gold remain the same.
* Given a guild whose party already contains the knight, when I hire the knight again, then the operation reports an error outcome and the party stays the same.
* Given a guild whose party has four heroes, when I hire another hero, then the operation reports an error outcome and the party stays the same.


### Story 3: Dismiss a hero
#### Statement

> As a guild master, I want to dismiss a hero from my party to get half the cost of hiring back.

#### Success Criteria

* Given a guild with 50 gold whose party contains a knight(cost 50), when I dismiss the knight, then the party is empty and the guild receives 25 gold and has a total of 75 gold.
* Given guild with 50 gold whose party contains a scholar(cost 15), when i dismiss the scholar, then the guild has 57 gold because the refund is half of the cost rounded down
* Given a party of four heroes, when I dismiss a hero and hire another one that I can afford, then I have a party of four with one hero replaced.


#### Error Criteria

* Given a party that does not contain the scholar, when I dismiss the Scholar, then the operation reports an error outcome and the party stays the same.
* Given an empty party, when I dismiss any hero, then the operation reports an error outcome because there is no hero to dismiss.


### Story 4: Send the party on a quest
#### Statement

> As a guild master, I want to see my party’s chase of beating the current quest and then send them on it.

#### Success Criteria

* Given a party with a knight(class: warrior, power: 30) and scholar(class: healer, power: 12), and a quest with difficulty 60, when I ask for my party's power and chance of winning, then I get a power of 42 and a 70% chance of winning.
* Given the same party and quest that gives the healer class a bonus, when I ask for my party's power and chance of winning, then my power is 54 and chance of winning is 90%.
* Given an empty party, then I ask for my power and chance of winning, then my power is 0 and my chance of winning is 0%.
* Given a party on its first attempt at a quest and the difficulty is 60, when the party losses, then the party gets consolatin gold with respect to the difficulty of the quest.
* Given a party on its second attempt at a quest, when the party losses, then the party gets no gold and has one more attempt at the quest
* Given a party on its third attempt at a quest and the guild has 100 gold, when the party losses, the party gets no gold, the quest "expires",  the guild's gold is now 75, and a new quest is generated.
* Givena party on any of the three attempts at a quest, when the party wins, the guild gains gold in relation to the quests difficulty, the party disbands, and a new qeust is generated.

#### Error Criteria

* Given a guild with an empty party, when I send the party on a quest, then the operation reports an error outcome and the party and guild are unchanged because there is no one to send.

### User Story 5: Save My Progress
#### Statement

> As a guild master, I want my guild's progress to save after every action that changes it so that I dont lose my gold, my party, or my quest progress when I close the game

#### Success Criteria

* Given a new guild with 100 gold, when I hire a Knight(50 gold), then the save file holds 50 gold and a Knight in the party.
* Given a guild that has won no quests, when a party wins the current quest, then the save file holds the guild's current gold, an empty party, 1 quest won, the next quest type, and 3 attempts left.
* Given a guild on its first attempt at a quest, when the party loses, then the save file holds the cosolatiion gold added, the same party, and 2 attempts left.

#### Error Criteria

* Given a guild with 40 gold, when I try to hire a Knight, then the operation reports an error and the save file is unchanged
* Given a guild with an empty party, when I try to send the party on a quest, then the operation reports an error and the save file is unchanged

### User Story 6: Continue Where I Left Off
#### Statement

> AS a guild master, I want the game to restore my guild when I come back to it, so that I can continue from where I left it

#### Success Criteria

* Given a saved guild with 50 gold, a party containing a Knight, 2 quests won, a cursed ruins quest, and 2 attempts left, when the game starts again, then the guild will have exactly those values
* Given no save file exists, when the game starts, I get a new guild with 100 gold, an empty party, no quests won, and a bandit raid quest with 3 attempts

#### Error Criteria

* Given a save file that is not a valid JSON, when the game starts, then it reports an error outcomeand the save file is unchanged.

### User Story 7: Retire my guild and try to beat my record
#### Statement

> As a guild master, I want to retire my guild and start a new one while the game remembers my best results so that I can keep trying to beat my own record

#### Success Criteria

* Given a guild that has won 5 quests, when I retire it, then I get a new guild with 100 gold, an empty party, no quests won, and a bandit raid with 3 attempts.
* Given I have retired guilds that won 5, 13, and 9 quests, when I view my hall of fame, Then I see 13, 9, and 5(highest to lowest)
* Given a hall of fame that already holds 5 entries, when I retire a guild that won more than the lowest entry, then the lowest entry is removed and the hall still holds 5 entries
* Given I have never retired a guild, when I view my hall of fame, then I see an empty list
* Given a guild that has hired a hero but won no quests, when I retire it, then I get a new guild, and the hall of fame is unchanged because a run with 0 wins is not recorded

#### Error Criteria

* Given any guild, when I retire a brand new(unchanged) guild, then the operation reports an error outcome

### User Story 8: Hire from a changing tavern
#### Statement

> As a guild master, I want the tavern to offer a different se9ection of heroes for each new quest, so that every quest is a new "puzzle"

#### Success Criteria

* Given a new quest, when I view the tavern, then it offers exactly 3 ofthe 6 hereos. 
* Given a tavern offereing the Squire, the Scholar, and the Knight, when I view the heroes I can afford with a 100 gold, then I am offered those three
* Given a guild that wins a quest, when the next quest begins, then the tavern offers a new selection of 3 hereos 
* Givena. guild that loses a quest but still has attempts left, when I view the tavern, then it offers teh same 3 hereos as before(failed attempt does not reshuffle options)

#### Error Criteria

* Given a tavern offereing the Squire, Scholar, and the Knight, when I hire the Paladin, the operation reports an error outcome, becuase the Knight is not in the tavern this quest


## Final Design

### Main classes and methods

#### Model
* `Hero`: a hero's name, class, power, and cost (`getName`, `getHeroClass`, `getPower`, `getCost`)
* `Party`: at most 4 heroes with no duplicates (`add`, `remove`, `has`, `power(questType)`)
* `Guild`: gold, a `Party`, the current quest, quests won, and attempts left (`recruite`, `dismiss`, `sendOnQuest`, `getTavern`, `affordableHeroes`, `winChance`, `isBrandNew`)
* `HallOfFame`: the 5 best retired runs, descending order (`record`, `getEntries`)
* Extra functions: `offeredHeroes`, `retireGuild`, `guildToData`/`guildFromData`, `hallToData`/`hallFromData`

#### Frontend
* one function per endpoint in `client/api.ts`
* functions that turn data into text in `view/guild.ts`: `questLine`, `chanceText`, `questMessage`, `hallLines`
* `GuildPage` owns the page's elements, connects each button to an `api.ts` function and redraws with the view functions

### Dependencies

* `Guild` depends on `Party` and `Hero`, `Party` depends on `Hero`, `retireGuild` depends on `Guild` and `HallOfFame`
* `GuildPage` depends on `api.ts` and `view/guild.ts`
* `view/guild.ts` depends on `api.ts`'s types and the model's `bonusClass`
* `api.ts` depends on the model's types (`HeroClass`, `QuestType`)

### Strengths

#### 1.
* Changin a game rule doesn't require a change to the server or the page(all the rules live in the model's methods)

#### 2.
* Changes to the save format cannot let invalid data into the game. If the save format changes, or a file is edited by had, the worst case scenario would be a clear errror at startup.

### Weaknesses

#### 1.
* the quest types are listed seperately as a union so adding a quest tupe means edititng `QuestType`, `bonusClass`, `nextQuestType`, `guildFromData`, `QUEST_TYPES` in `api.ts` and `questName` in `view/guild.ts`
* Improvement: keep one list of quest types (id, name, favoured class) in the model and derive the rest from that

#### 2.
* Every new feature makes `GuildPage` bigger. `GuildPage` owns all the page's elements and handles all the buttons: the party, tavern, quests, retiring, and the hall of fame and adding new features stockpiles on the class and changing one part risks breaking another
* Improvement: spliitting the class into a single class per panel (`GuildPanel`, `TavernPanel`, etc..) and `GuildPage` would only create them and tell them to redraw

## Demo Video

https://youtu.be/TNuGEEsvqp4?si=WsAzpdlFcLzbivba
