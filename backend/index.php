<?php
require_once __DIR__ . '/config/database.php';

require_once __DIR__ . '/repositories/MovieRepository.php';
require_once __DIR__ . '/controllers/MovieController.php';

require_once __DIR__ . '/repositories/RoomRepository.php';
require_once __DIR__ . '/controllers/RoomController.php';


require_once __DIR__ . '/repositories/ScreeningRepository.php';
require_once __DIR__ . '/controllers/ScreeningController.php';


$request = $_GET['action'] ?? '';





$movieController = new MovieController();
$roomController = new RoomController();
$screeningController = new ScreeningController();


switch ($request) {
    // Movie routes
    case 'list_movies':
        $movieController->list();
        break;
    case 'show_movie':
        $movieController->show();
        break;
    case 'add_movie':
        $movieController->add();
        break;
    case 'update_movie':
        $movieController->update();
    case 'delete_movie':
        $movieController->delete();
        break;

    // Room routes pour room
    case 'list_rooms':
        $roomController->list();
        break;
    case 'show_room':
        $roomController->show();
        break;
    case 'add_room':
        $roomController->add();
        break;

    case 'update_room':
        $roomController->update();
    case 'delete_room':
        $roomController->delete();
        break;
    // pour les sreening
    case 'list_screening':
        $screeningController->list();
        break;
    // case 'show_screening':
    // $screeningController->show();
    // break;
    case 'add_screening':
        $screeningController->add();
        break;
    case 'delete_screening':
        $screeningController->delete();
        break;

    case 'update_screening':
        $screeningController->update();
        break;

    default:
        echo json_encode(["error" => " Action not found "]);
        break;
}
