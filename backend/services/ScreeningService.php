<?php

class ScreeningService {
    private $repository;

    public function __construct($pdo) {
        $this->repository = new ScreeningRepository($pdo);
    }

    public function canSchedule($roomId, $startTime, $duration) {
        $endTime = date('Y-m-d H:i:s', strtotime($startTime . " + $duration minutes"));
        
        $conflicts = $this->repository->findConflicts($roomId, $startTime, $endTime);
        
        return count($conflicts) === 0; 
    }
}