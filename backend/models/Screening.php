<?php


class Screening
{
    public $id;          
    public $movie_id;   
    public $room_id;     
    public $start_time;  
    public $active;   
    public $movie_title; 
    public $room_name;
    public $room_capacity;   
    public ?string $deleted_at = null;
}