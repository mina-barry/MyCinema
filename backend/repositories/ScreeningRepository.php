<?php
require_once 'models/Screening.php';


class ScreeningRepository
{
    private $pdo;

    public function __construct()
    {
        global $pdo;
        $this->pdo = $pdo;
    }


    public function findConflicts($roomId, $start, $end)
    {
        $sql = "SELECT s.* FROM screenings s
                JOIN movies m ON s.movie_id = m.id
                WHERE s.room_id = ? 
                AND s.active = 1
                AND (
                    (s.start_time BETWEEN ? AND ?) 
                    OR 
                    (DATE_ADD(s.start_time, INTERVAL m.duration MINUTE) BETWEEN ? AND ?) 
                )";
        $stmt = $this->pdo->prepare($sql);
        $stmt->execute([$roomId, $start, $end, $start, $end]);
        return $stmt->fetchAll();
    }

    public function add(Screening $screening)
    {
        $stmt = $this->pdo->prepare("INSERT INTO screenings (movie_id, room_id, start_time) VALUES (?, ?, ?)");
        return $stmt->execute([$screening->movie_id, $screening->room_id, $screening->start_time]);
    }

    public function delete(int $id): bool
    {
        $stmt = $this->pdo->prepare("
            UPDATE screenings
            SET deleted_at = NOW()
            WHERE id = ?
        ");

        return $stmt->execute([$id]);
    }


    public function getAll()
    {
        $sql = "SELECT s.*, m.title as movie_title, r.name as room_name, r.capacity as room_capacity 
            FROM screenings s
            JOIN movies m ON s.movie_id = m.id
            JOIN rooms r ON s.room_id = r.id
            WHERE s.active = 1 
                AND s.deleted_at IS NULL
                AND m.deleted_at IS NULL
                AND r.deleted_at IS NULL
            ORDER BY s.start_time ASC";

        $stmt = $this->pdo->query($sql);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // ---------------------------------------

    public function update(Screening $screening)
    {
        $sql = "UPDATE screenings 
            SET movie_id = ?, room_id = ?, start_time = ? 
            WHERE id = ?"; // L'ID doit être là !
        $stmt = $this->pdo->prepare($sql);
        return $stmt->execute([
            $screening->movie_id,
            $screening->room_id,
            $screening->start_time,
            $screening->id
        ]);
    }
}
