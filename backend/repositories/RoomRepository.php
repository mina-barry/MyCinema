<?php
require_once 'models/Room.php';


class RoomRepository
{
    private $pdo;

    public function __construct()
    {
        global $pdo;
        $this->pdo = $pdo;
    }

    public function getAll()
    {
        $stmt = $this->pdo->query("SELECT * FROM rooms WHERE deleted_at IS NULL");
        return $stmt->fetchAll(PDO::FETCH_CLASS, "Room");
    }

    public function find($id)
    {
        $stmt = $this->pdo->prepare("SELECT * FROM rooms WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetchObject("Room");
    }

    public function add(Room $room)
    {
        $stmt = $this->pdo->prepare("INSERT INTO rooms (name, capacity, type) VALUES (?, ?, ?)");
        return $stmt->execute([
            $room->name,
            $room->capacity,
            $room->type
        ]);
    }

    public function update(Room $room)
    {
        $stmt = $this->pdo->prepare("UPDATE rooms SET name = ?, capacity = ?, type = ? WHERE id = ?");
        return $stmt->execute([
            $room->name,
            $room->capacity,
            $room->type,
            $room->id
        ]);
    }

    public function delete(int $id): bool
    {
        $check = $this->pdo->prepare("
            SELECT COUNT(*)
            FROM screenings
            WHERE room_id = ?
            AND deleted_at IS NULL
        ");
        $check->execute([$id]);

        if ($check->fetchColumn() > 0) {
            // La salle a encore des séances actives
            return false;
        }

        // Soft delete de la salle
        $stmt = $this->pdo->prepare("
            UPDATE rooms
            SET deleted_at = NOW()
            WHERE id = ?
        ");

        return $stmt->execute([$id]);
    }
}
