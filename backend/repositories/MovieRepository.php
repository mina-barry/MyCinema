<?php

require_once 'models/Movie.php';

class MovieRepository
{
    private $pdo;
    public function __construct()
    {
        global $pdo;
        $this->pdo = $pdo;
    }

    public function getAll()
    {
        $stmt = $this->pdo->query("SELECT * FROM movies WHERE deleted_at IS NULL");
        return $stmt->fetchAll(PDO::FETCH_CLASS, "Movie");
    }

    public function add(Movie $movie)
    {
        $sql = "INSERT INTO movies (title, description, duration, release_year, genre, director, poster) 
            VALUES (?, ?, ?, ?, ?, ?, ?)";

        $stmt = $this->pdo->prepare($sql);

        return $stmt->execute([
            $movie->title,
            $movie->description,
            $movie->duration,
            $movie->release_year,
            $movie->genre,
            $movie->director,
            $movie->poster
        ]);
    }


    public function update(Movie $movie)
    {
        $sql = "UPDATE movies 
            SET title = ?, 
                description = ?, 
                duration = ?, 
                release_year = ?, 
                genre = ?, 
                director = ?, 
                poster = ? 
            WHERE id = ?";

        $stmt = $this->pdo->prepare($sql);

        return $stmt->execute([
            $movie->title,
            $movie->description,
            $movie->duration,
            $movie->release_year,
            $movie->genre,
            $movie->director,
            $movie->poster,
            $movie->id
        ]);
    }

    public function delete(int $id): bool
    {
        $check = $this->pdo->prepare("
            SELECT COUNT(*) 
            FROM screenings 
            WHERE movie_id = ? 
            AND deleted_at IS NULL
        ");
        $check->execute([$id]);

        if ($check->fetchColumn() > 0) {
            return false;
        }

        $stmt = $this->pdo->prepare("
            UPDATE movies 
            SET deleted_at = NOW() 
            WHERE id = ?
        ");

        return $stmt->execute([$id]);
    }


    public function find($id)
    {
        $stmt = $this->pdo->prepare("SELECT * FROM movies WHERE id = ?");
        $stmt->execute([$id]);
        return $stmt->fetchObject("Movie");
    }

    public function getPaginated($limit, $offset)
    {
        $stmt = $this->pdo->prepare("SELECT * FROM movies LIMIT ? OFFSET ?");
        $stmt->bindValue(1, (int)$limit, PDO::PARAM_INT);
        $stmt->bindValue(2, (int)$offset, PDO::PARAM_INT);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_CLASS, "Movie");
    }
}
