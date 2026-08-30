/**
 * Manages the waiting queue and creates rooms when enough players are available.
 */
export function createMatchmakingService(gameRoomService) {
  const queue = [];
  const pendingRooms = new Map();

  function joinQueue(ws) {
    if (queue.includes(ws)) return;

    queue.push(ws);

    sendQueueStatus();

    if (queue.length >= 2) {
      const p1 = queue.shift();
      const p2 = queue.shift();

      const room = gameRoomService.createRoom(p1, p2);
      pendingRooms.set(room.id, room);

      p1.send(JSON.stringify({
        type: 'gameStart',
        roomId: room.id,
        role: 'player1'
      }));

      p2.send(JSON.stringify({
        type: 'gameStart',
        roomId: room.id,
        role: 'player2'
      }));
    }
  }

  function leaveQueue(ws) {
    const i = queue.indexOf(ws);
    if (i !== -1) queue.splice(i, 1);
    sendQueueStatus();
  }

  function playerReady(ws) {
    const roomId = ws.roomId;
    if (!roomId) return;

    const room = pendingRooms.get(roomId);
    if (!room) return;

    room.readyCount = (room.readyCount || 0) + 1;

    if (room.readyCount === 2) {
      pendingRooms.delete(roomId);
      gameRoomService.sendGameInit(room);
    }
  }

  function sendQueueStatus() {
    queue.forEach((ws, index) => {
      ws.send(JSON.stringify({
        type: 'queueStatus',
        position: index + 1,
        total: queue.length
      }));
    });
  }

  return {
    joinQueue,
    leaveQueue,
    playerReady
  };
}
