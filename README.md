# BombPainting - Multiplayer Game

A 2D multiplayer game focused on client-server architecture and real-time communication using WebSockets.

Developed as part of a university assignment at Rey Juan Carlos University.

## Note

As this project was developed as a university assignment, the in-game interface and tutorial are primarily in Spanish. The source code and documentation have been translated into English for portfolio purposes.

## Authors

This project was developed as a five-person university group assignment.

**Programming and technical implementation:**  
Raúl Benítez Tiburón

**Art and visual assets:**  
[Sandra Sáez Piña], [Aroa Quiroga Martínez]

**Music**:
[Ester Díaz Monzonis]

**Additional group contributors:**  
[Daniela Tocino Jiménez]

## Overview

The goal of the project was to create a two-player Bomberman-style game where players compete by placing bombs, destroying obstacles, collecting power-ups, and eliminating their opponent.

The project implements:

- Two-player local gameplay.
- Two-player online gameplay using WebSockets.
- Matchmaking and game room creation.
- Bombs and explosion propagation.
- Destructible and indestructible walls.
- Power-ups and player lives.
- Character selection and multiple game scenes.

## Game Modes

### Local

Two players can play on the same computer.

**Player 1:**

- `WASD` to move.
- `Space` to place bombs.

**Player 2:**

- Arrow keys to move.
- `Enter` to place bombs.

Before starting the match, both players select their character.

**Player 1:**

- `A` / `D` to change character.
- `Space` to confirm.

**Player 2:**

- `Left` / `Right` arrows to change character.
- `Enter` to confirm.

At the beginning of the local match, a tutorial explaining the controls and power-ups is displayed in Spanish. Press `Escape` to close the tutorial.

During the match, pressing `Escape` opens the pause menu, where the player can return to the main menu.

### Online

The online mode allows two players to play through a WebSocket connection.

Both players use:

- `WASD` to move.
- `Space` to place bombs.

The tutorial is not displayed in online mode.

## Online Architecture

The online mode uses a client-server architecture.

```text
Client
   │
   │ WebSocket
   ▼
Matchmaking
   │
   ▼
Game Room
   │
   ├── Player state
   ├── Bombs
   ├── Explosions
   ├── Power-ups
   └── Map state
   │
   ▼
Clients
```

The client sends player inputs to the server, while the server manages the game state and sends the necessary updates back to the clients.

### Matchmaking

When a player starts online matchmaking, a WebSocket connection is established.

When two players are available:

1. A game room is created.
2. Each player is assigned a role.
3. Both clients are notified.
4. The game starts once both players are ready.

## Gameplay

Players can move around the map, place bombs, destroy walls, and collect power-ups.

Bomb explosions propagate in four directions until they reach an obstacle or their maximum range.

Indestructible walls stop the explosion, while destructible walls are destroyed when hit.

Players start with multiple lives and can be defeated after losing them all.

## Power-ups

The game includes four types of power-ups:

- **More Bombs** — increases the maximum number of bombs.
- **Bigger Explosion** — increases explosion range.
- **Faster Explosion** — reduces bomb activation time.
- **More Life** — grants an additional life up to the configured limit.

## Technologies

- JavaScript
- Phaser 3
- Node.js
- Express
- WebSockets
- Webpack
- Client-Server Architecture

## Demo

A demo video can be found inside the folder `Demo`.

The online gameplay demo was recorded on the same computer using two browser tabs. When one of the tabs was not in focus, the browser could reduce its update frequency, so both game views may not update simultaneously during the recording.

## Running Locally

The project requires **Node.js**.

Open a terminal in the `Project` folder.

To install the project dependencies:

```bash
npm install
```

To build and start the server:

```bash
npm start
```

The game can then be accessed at:

```text
http://localhost:3000
```

The WebSocket server runs on:

```text
ws://localhost:3000
```

## Project Structure

```text
Project/
├── public/
├── src/
│   ├── client/
│   │   ├── entities/
│   │   ├── map/
│   │   ├── scenes/
│   │   └── main.js
│   │
│   └── server/
│       ├── services/
│       └── index.js
│
├── package.json
├── package-lock.json
├── webpack.config.js
└── eslint.config.mjs
```

The client contains the game scenes, entities, map management and Phaser configuration.

The server contains the WebSocket server, matchmaking system and game room management.

## Limitations

The online mode can feel noticeably slow during gameplay.

The project was developed before optimisation techniques for networked games had been covered in the course, so the online implementation was not heavily optimised.

There are also some limitations related to player disconnections:

- If a player leaves the waiting room, the other player is not given a detailed explanation of why the connection ended.
- If the server stops unexpectedly, connected clients do not currently provide dedicated feedback for the server disconnection.
- The waiting-room player counter displays the expected player count incorrectly (`1/1` instead of `1/2`).

## Academic Context & Credits

This project was developed as a university assignment at **Rey Juan Carlos University**.

The project was developed using a client-server architecture with Phaser and WebSockets.

The portfolio version contains the project-specific implementation and has been cleaned and documented in English while preserving the original gameplay and network logic.

## Credits & Assets

The visual assets were created by members of the project team.

### Sound Effects

Most sound effects were obtained from **Pixabay**. The corresponding creators are:

- **Button:** Crunchpix Studio
- **Button Click:** freesound_community
- **Explosion:** u_b32baquv5u
- **Explosion:** soundreality
- **Life Lost:** u_8g40a9z0la
- **Bomb:** universfield
- **Special Bomb:** freesound_community

The `powerUp` sound effect was generated using **sfxr** and is distributed under the **Unlicense**.

The original attribution information is also included in:

`Project/public/assets/efectosDeSonido/licencias.txt`
