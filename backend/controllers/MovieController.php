<?php
require_once 'models/Movie.php';

class MovieController
{
    private $repository;

    public function __construct()
    {
        $this->repository = new MovieRepository();
    }

    public function list()
    {
        header('Content-Type: application/json');
        echo json_encode($this->repository->getAll());
    }

    public function show()
    {
        $id = $_GET['id'] ?? null;
        if ($id) {
            $movie = $this->repository->find($id);
            echo json_encode($movie);
        } else {
            echo json_encode(["error" => "ID manquant"]);
        }
    }

    public function add()
    {
        $body = file_get_contents('php://input');

        $data = json_decode($body, true);

        if (!empty($data['title'])) {
            $movie = new Movie();
            $movie->title = $data['title'];
            $movie->description = $data['description'] ?? null;
            $movie->duration = $data['duration'] ?? null;
            $movie->release_year = $data['release_year'] ?? null;
            $movie->genre = $data['genre'] ?? null;
            $movie->director = $data['director'] ?? null;
            $movie->poster = $data['poster'] ?? null;

            $success = $this->repository->add($movie);


            header('Content-Type: application/json');
            echo json_encode(["status" => "success", "data" => $success]);
        } else {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Données invalides ou titre manquant"]);
        }
    }

public function update()
{
    $data = json_decode(file_get_contents('php://input'), true);

    $id = $data['id'] ?? null;

    if (!$id || !$data) {
        echo json_encode([
            "success" => false,
            "message" => "ID ou données manquantes"
        ]);
        return;
    }

    $movie = $this->repository->find($id);

    if (!$movie) {
        echo json_encode([
            "success" => false,
            "message" => "Film introuvable"
        ]);
        return;
    }

    $movie->title = $data['title'] ?? $movie->title;
    $movie->description = $data['description'] ?? $movie->description;
    $movie->duration = $data['duration'] ?? $movie->duration;
    $movie->release_year = $data['release_year'] ?? $movie->release_year;
    $movie->genre = $data['genre'] ?? $movie->genre;
    $movie->director = $data['director'] ?? $movie->director;
    $movie->poster = $data['poster'] ?? $movie->poster;

    $success = $this->repository->update($movie);

    header('Content-Type: application/json');
    echo json_encode(["success" => $success]);
}

    public function delete()
    {
        $id = $_GET['id'] ?? null;

        if ($id) {
            $success = $this->repository->delete($id);
            header('Content-Type: application/json');
            echo json_encode(["success" => $success]);
        } else {
            echo json_encode(["error" => "ID manquant"]);
        }
    }
}
