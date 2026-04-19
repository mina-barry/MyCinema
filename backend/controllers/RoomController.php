<?php
require_once 'models/Room.php';

class RoomController
{
    private $repository;

    public function __construct()
    {
        $this->repository = new RoomRepository();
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
            $room = $this->repository->find($id);
            echo json_encode($room);
        } else {
            echo json_encode(["error" => "ID manquant"]);
        }
    }

    public function add()
    {
        $json = file_get_contents('php://input');

        $data = json_decode($json, true);

        if (!empty($data['name'])) {
            $room = new Room();
            $room->name = $data['name'] ?? null;
            $room->capacity = $data['capacity'] ?? null;
            $room->type = $data['type'] ?? null;
            $room->active = $data['active'] ?? 0;

            $success = $this->repository->add($room);

            echo json_encode(["status" => "success", "data" => $success]);
        } else {
            http_response_code(400);
            echo json_encode(["status" => "error", "message" => "Données invalides ou nom manquant"]);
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

        $room = $this->repository->find($id);

        if (!$room) {
            echo json_encode([
                "success" => false,
                "message" => "Salle introuvable"
            ]);
            return;
        }

        $room->name = $data['name'] ?? $room->name;
        $room->capacity = $data['capacity'] ?? $room->capacity;
        $room->type = $data['type'] ?? $room->type;
        $room->active = $data['active'] ?? $room->active;

        $success = $this->repository->update($room);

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
