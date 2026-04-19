<?php
require_once 'models/Movie.php';
require_once 'services/ScreeningService.php';

class ScreeningController
{
    private $repository;
    private $movieRepository;

    public function __construct()
    {
        $this->repository = new ScreeningRepository();
        $this->movieRepository = new MovieRepository();
    }

    public function list()
    {
        header('Content-Type: application/json');
        echo json_encode($this->repository->getAll());
    }

    public function add()
    {
        $data = json_decode(file_get_contents("php://input"), true);

        $movie = $this->movieRepository->find($data['movie_id']);
        
        global $pdo; 
        $service = new ScreeningService($pdo);

        $isAvailable = $service->canSchedule(
            $data['room_id'], 
            $data['start_time'], 
            $movie->duration
        );

        if (!$isAvailable) {
            http_response_code(400);
            echo json_encode(["error" => "La salle est déjà occupée sur ce créneau horaire."]);
            return;
        }

        $screening = new Screening();
        $screening->movie_id = $data['movie_id'];
        $screening->room_id = $data['room_id'];
        $screening->start_time = $data['start_time'];

        $success = $this->repository->add($screening);
        echo json_encode(["success" => $success]);
    }

    public function delete()
    {
        $id = $_GET['id'] ?? null;
        $success = $this->repository->delete($id);
        echo json_encode(["success" => $success]);
    }

    // ---------------------------

 public function update()
{
    $data = json_decode(file_get_contents('php://input'), true);

    $id = $data['id'] ?? null;

    if ($id && $data) {
        $screening = new Screening();
        $screening->id = $id;
        $screening->movie_id = $data['movie_id'];
        $screening->room_id = $data['room_id'];
        $screening->start_time = $data['start_time'];

        $success = $this->repository->update($screening);

        echo json_encode(["success" => $success]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Données manquantes"
        ]);
    }
}

}