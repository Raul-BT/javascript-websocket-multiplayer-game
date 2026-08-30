/**
 * Manages online game rooms and the authoritative server-side game state.
 */
export function createGameRoomService() {

  const rooms = new Map();
  let nextRoomId = 1;

  const TILE_EMPTY = 0;

  const COLLIDER_OFFSET_Y = 24;
  const COLLIDER_HALF_HEIGHT = 8;

  const tileSize = 64;

  const logicMap = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,0,0,2,1,1,0,0,2,0,1,1,2,0,0,1],
    [1,0,1,0,0,1,2,1,1,0,1,0,0,1,0,1],
    [1,2,2,0,2,0,0,0,0,2,0,2,0,0,2,1],
    [1,1,0,2,0,2,1,0,0,1,2,0,2,0,1,1],
    [1,2,0,1,1,0,2,0,2,0,0,1,1,0,2,1],
    [1,0,0,1,1,0,0,2,0,0,2,1,1,0,0,1],
    [1,1,2,0,0,2,1,0,2,1,0,0,0,2,1,1],
    [1,0,0,0,2,0,2,0,2,0,0,2,0,0,2,1],
    [1,2,1,0,0,1,0,1,1,2,1,0,0,1,0,1],
    [1,0,0,2,1,1,0,2,0,0,1,1,2,0,0,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  ];

  function createRoom(player1Ws, player2Ws) {
    const roomId = `room_${nextRoomId++}`;

    const room = {
      id: roomId,
      logicMap: JSON.parse(JSON.stringify(logicMap)),
      active: true,
      bombs: [],
      powerups: [],
      activeExplosions: [],
      players: [
        {
          ws: player1Ws,
          id: 'player1',
          x: 1 * tileSize + tileSize / 2,
          y: 1 * tileSize + tileSize / 2,
          name: 'paca',
          maxBombs: 1,
          bombsPlaced: 0,
          explosionRange: 1,
          activationSpeed: 1,
          lifes: 3,
          alive: true
        },
        {
          ws: player2Ws,
          id: 'player2',
          x: 14 * tileSize + tileSize / 2,
          y: 10 * tileSize + tileSize / 2,
          name: 'acop',
          maxBombs: 1,
          bombsPlaced: 0,
          explosionRange: 1,
          activationSpeed: 1,
          lifes: 3,
          alive: true
        }
      ]
    };

    player1Ws.roomId = roomId;
    player2Ws.roomId = roomId;

    rooms.set(roomId, room);
    return room;
  }

  function sendGameInit(room) {
    const payload = {
      type: 'gameInit',
      players: room.players.map(p => ({
        id: p.id,
        x: p.x,
        y: p.y,
        name: p.name
      }))
    };

    room.players.forEach(p => {
      if (p.ws.readyState === 1) {
        p.ws.send(JSON.stringify(payload));
      }
    });
  }

  function handleDisconnect(ws) {
    const roomId = ws.roomId;
    if (!roomId) return;

    const room = rooms.get(roomId);
    if (!room || !room.active) return;

    room.active = false;

    room.players.forEach(p => {
      if (p.ws !== ws && p.ws.readyState === 1) {
        p.ws.send(JSON.stringify({ type: 'playerDisconnected' }));
      }
    });

    rooms.delete(roomId);
  }

  function handlePlayerMove(ws, dir) {
    const roomId = ws.roomId;

    const speed = 1.0;

    let vx = 0, vy = 0;
    if (!roomId) return;

    const room = rooms.get(roomId);
    if (!room) return;

    const player = room.players.find(p => p.ws === ws);

    if (!player) return;

    if(dir === 'left') {vx = -speed}
    else if(dir === 'right') { vx = speed}
    else if(dir === 'up'){ vy = -speed}
    else if(dir === 'down'){vy = speed};

    const newX = player.x + vx;
    const newY = player.y + vy;

    if (canMoveTo(room, newX, newY, dir)) {
      player.x = newX;
      player.y = newY;
    }

    if (dir == 'left' || dir == 'right' || dir == 'up' || dir == 'down') {
      player.facing = dir;
    }else{
      player.facing = null;
    }
  }

  function handleBombPlaced(ws) {
    const room = rooms.get(ws.roomId);
    if (!room) return;

    const player = room.players.find(p => p.ws === ws);
    if (!player || !player.alive) return;

    if (player.bombsPlaced >= player.maxBombs) return;

    const gridX = Math.floor(player.x / tileSize);
    const gridY = Math.floor(player.y / tileSize);

    if (room.bombs.some(b => b.x === gridX && b.y === gridY)) return;

    player.bombsPlaced++;

    const bomb = {
      x: gridX,
      y: gridY,
      owner: player.id,
      activationSpeed: player.activationSpeed,
      explosionRange: player.explosionRange,
      placedAt: Date.now()
    };

    room.bombs.push(bomb);

    broadcast(room, {
      type: "bombSpawned",
      x: gridX,
      y: gridY,
      owner: player.id,
      activationSpeed: bomb.activationSpeed,
      explosionRange: bomb.explosionRange
    });
  }

  setInterval(() => {
    rooms.forEach(room => {
      if (room.active) {
        updateBombs(room);
        updateExplosions(room);
        broadcast(room, {
          type: "stateUpdate",
          players: room.players.map(p => ({
          id: p.id,
          x: p.x,
          y: p.y,
          facing: p.facing
          }))
        });
      }
    });
  }, 50);

  function updateBombs(room) {
    const now = Date.now();

    room.bombs = room.bombs.filter(bomb => {
      const delay = [4000, 3500, 3000, 2500][bomb.activationSpeed - 1] || 4000;

      if (now - bomb.placedAt >= delay) {
        explodeBomb(room, bomb);
        return false;
      }
      return true;
    });
  }

  function explodeBomb(room, bomb) {

    const owner = room.players.find(p => p.id === bomb.owner);
    if (owner) {
      owner.bombsPlaced = Math.max(0, owner.bombsPlaced - 1);
    }

    const explosionTiles = [];

    explosionTiles.push({ x: bomb.x, y: bomb.y });

    const dirs = [
      { dx: 1, dy: 0 },
      { dx: -1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: 0, dy: -1 }
    ];

    for (const { dx, dy } of dirs) {
      for (let i = 1; i <= bomb.explosionRange; i++) {
        const x = bomb.x + dx * i;
        const y = bomb.y + dy * i;

        const tile = room.logicMap[y][x];

        if (tile === 1) break;

        if (tile === 2) {
          room.logicMap[y][x] = 0;
          broadcast(room, {
            type: "blockDestroyed",
            x,
            y
          });

          maybeSpawnPowerup(room, x, y);
          break;
        }

        explosionTiles.push({ x, y });
      }
    }

    room.activeExplosions.push({
      tiles: explosionTiles,
      createdAt: Date.now(),
      lastDamageTick: new Map()
    });

    broadcast(room, {
      type: "bombExploded",
      x: bomb.x,
      y: bomb.y,
      tiles: explosionTiles
    });
  }

  function maybeSpawnPowerup(room, x, y) {

    if (Math.random() < 0.5) {

      const type = ["range", "speed", "bombs", "life"][Math.floor(Math.random() * 4)];
      room.powerups.push({ x, y, type });

      broadcast(room, {
        type: "powerupSpawned",
        x, y, powerupType: type
      });
    }
  }

  function handlePowerupPickup(ws, x, y) {
    const room = rooms.get(ws.roomId);
    if (!room) return;

    const index = room.powerups.findIndex(p => p.x === x && p.y === y);
    if (index === -1) return;

    const powerup = room.powerups.splice(index, 1)[0];

    const player = room.players.find(p => {
      const px = Math.floor(p.x / tileSize);
      const topY = p.y - COLLIDER_OFFSET_Y;
      const bottomY = p.y + COLLIDER_OFFSET_Y + COLLIDER_HALF_HEIGHT;

      const pyTop = Math.floor(topY / tileSize);
      const pyBottom = Math.floor(bottomY / tileSize);

      return px === x && (pyTop === y || pyBottom === y);
    });

    if (!player) return;

    switch (powerup.type) {
      case "bombs":
        player.maxBombs = Math.min(player.maxBombs + 1, 3);
        break;

      case "range":
        player.explosionRange = Math.min(player.explosionRange + 1, 3);
        break;

      case "speed":
        player.activationSpeed = Math.min(player.activationSpeed + 1, 4);
        break;

      case "life":
        player.lifes = Math.min(player.lifes + 1, 3);
        break;

      default:
        console.warn("[SERVER] Tipo de powerup desconocido:", powerup.type);
        return;
    }

    broadcast(room, {
      type: "powerupCollected",
      playerId: player.id,
      powerupType: powerup.type,
      x, y,
      stats: {
        maxBombs: player.maxBombs,
        explosionRange: player.explosionRange,
        activationSpeed: player.activationSpeed,
        lifes: player.lifes
      }
    });
  }

  function canMoveTo(room, newX, newY, dir) {
    let checkX = newX;
    let checkY = newY;

    if (dir === 'down') {
      checkY = newY + COLLIDER_OFFSET_Y + COLLIDER_HALF_HEIGHT;
    } if (dir === 'up') {
      checkY = newY;
    } if (dir === 'left') {
      checkX = newX - 10;
    } if (dir === 'right') {
      checkX = newX + 10;
    }
    const tileX = Math.floor(checkX / tileSize);
    const tileY = Math.floor(checkY / tileSize);
    return room.logicMap[tileY][tileX] === TILE_EMPTY;
  }

  function updateExplosions(room) {
    const now = Date.now();

    room.activeExplosions = room.activeExplosions.filter(explosion => {

      if (now - explosion.createdAt >= 2000) {
        return false;
      }

      room.players.forEach(player => {
        if (!player.alive) return;

        const lastHit = explosion.lastDamageTick.get(player.id) || 0;
        if (now - lastHit < 1000) return;

        const px = Math.floor(player.x / tileSize);

        const feetY = player.y + COLLIDER_OFFSET_Y + COLLIDER_HALF_HEIGHT;
        const pyFeet = Math.floor(feetY / tileSize);

        const hit = explosion.tiles.some(t =>
          t.x === px && t.y === pyFeet
        );

        if (!hit) return;

        explosion.lastDamageTick.set(player.id, now);
        player.lifes--;

        if (player.lifes <= 0) {
          player.alive = false;

          broadcast(room, {
            type: "playerDied",
            playerId: player.id
          });
        } else {

          broadcast(room, {
            type: "playerDamaged",
            playerId: player.id,
            lifes: player.lifes
          });
        }
      });

      return true;
    });
  }

  function handlePlayerLeave(ws){
    const roomId = ws.roomId;
    if (!roomId) return;

    const room = rooms.get(roomId);
    if (!room) return;

    const player = room.players.find(p => p.ws === ws);
    if (!player) return;

    player.alive = false;
    player.lifes = 0;

    broadcast(room, {
      type: "playerDied",
      playerId: player.id,
    });
  }

  function broadcast(room, data) {
    let payload = null;

    switch (data.type) {

      case "bombSpawned":
        payload = {
          type: "bombSpawned",
          x: data.x,
          y: data.y,
          owner: data.owner,
          activationSpeed: data.activationSpeed,
          explosionRange: data.explosionRange
        };
        break;

      case "bombExploded":
        payload = {
          type: "bombExploded",
          x: data.x,
          y: data.y,
          tiles: data.tiles
        };
        break;

      case "blockDestroyed":
        payload = {
          type: "blockDestroyed",
          x: data.x,
          y: data.y
        };
        break;

      case "powerupSpawned":
        payload = {
          type: "powerupSpawned",
          x: data.x,
          y: data.y,
          powerupType: data.powerupType
        };
        break;

      case "playerDied":
        payload = {
          type: "playerDied",
          playerId: data.playerId
        };
        break;

      case "stateUpdate":
        payload = {
          type: "stateUpdate",
          players: data.players
        };
        break;

      case "powerupCollected":
        payload = {
          type: "powerupCollected",
          playerId: data.playerId,
          powerupType: data.powerupType,
          x: data.x,
          y: data.y,
          stats: data.stats
        };
        break;

      case "playerDamaged":
        payload = {
          type: "playerDamaged",
          playerId: data.playerId,
          lifes: data.lifes
        };
      break;

      default:
        console.warn("Broadcast desconocido:", data.type);
        return;
      }

    const message = JSON.stringify(payload);

    room.players.forEach(p => {
      if (p.ws.readyState === 1) {
        p.ws.send(message);
      }
    });
  }

  return {
    createRoom,
    sendGameInit,
    handleDisconnect,
    handlePlayerMove,
    handleBombPlaced,
    handlePowerupPickup,
    handlePlayerLeave
  };
}
