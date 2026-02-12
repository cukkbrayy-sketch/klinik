<?php
/**
 * Database Configuration for Klinik Application
 * MySQL Connection Settings
 */

class Database {
    private $host = "localhost";
    private $username = "root";
    private $password = "";
    private $database = "db_jadwal_dokter";
    private $conn;
    
    public function __construct() {
        $this->connect();
    }
    
    private function connect() {
        try {
            $this->conn = new mysqli(
                $this->host,
                $this->username,
                $this->password,
                $this->database
            );
            
            if ($this->conn->connect_error) {
                throw new Exception("Connection failed: " . $this->conn->connect_error);
            }
            
            // Set charset to utf8mb4 for full Unicode support
            $this->conn->set_charset("utf8mb4");
            
        } catch (Exception $e) {
            die("Database connection error: " . $e->getMessage());
        }
    }
    
    public function getConnection() {
        return $this->conn;
    }
    
    public function close() {
        if ($this->conn) {
            $this->conn->close();
        }
    }
    
    // Helper method for prepared statements
    public function prepare($sql) {
        return $this->conn->prepare($sql);
    }
    
    // Helper method to execute query and return results
    public function query($sql) {
        return $this->conn->query($sql);
    }
    
    // Get last insert ID
    public function lastInsertId() {
        return $this->conn->insert_id;
    }
    
    // Escape string to prevent SQL injection
    public function escape($string) {
        return $this->conn->real_escape_string($string);
    }
}

// Create global database instance
$db = new Database();
?>
