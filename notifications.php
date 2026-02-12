<?php
/**
 * API Endpoint for Notifications
 * Handles notification history operations
 */

require_once '../config/database.php';
require_once '../config/security.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token');

// Initialize security (session & CSRF)
Security::init();

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    $db = new Database();
    $conn = $db->getConnection();
    
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch ($method) {
        case 'GET':
            handleGet($conn);
            break;
        case 'DELETE':
            handleDelete($conn);
            break;
        default:
            sendResponse(['error' => 'Method not allowed'], 405);
    }
    
} catch (Exception $e) {
    sendResponse(['error' => 'Server error: ' . $e->getMessage()], 500);
} finally {
    if (isset($db)) {
        $db->close();
    }
}

function handleGet($conn) {
    $limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 50;
    $type = isset($_GET['type']) ? $_GET['type'] : '';
    
    $sql = "SELECT * FROM notification_history WHERE 1=1";
    $params = [];
    $types = '';
    
    if (!empty($type)) {
        $sql .= " AND type = ?";
        $params[] = $type;
        $types .= 's';
    }
    
    $sql .= " ORDER BY created_at DESC LIMIT ?";
    $params[] = $limit;
    $types .= 'i';
    
    $stmt = $conn->prepare($sql);
    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $result = $stmt->get_result();
    
    $notifications = [];
    while ($row = $result->fetch_assoc()) {
        $notifications[] = $row;
    }
    
    sendResponse(['data' => $notifications]);
}

function handleDelete($conn) {
    $clearAll = isset($_GET['clear_all']) ? $_GET['clear_all'] : 'false';
    
    if ($clearAll === 'true') {
        $stmt = $conn->prepare("DELETE FROM notification_history");
        if ($stmt->execute()) {
            sendResponse([
                'success' => true,
                'message' => 'All notifications cleared'
            ]);
        } else {
            sendResponse(['error' => 'Failed to clear notifications'], 500);
        }
    } else {
        sendResponse(['error' => 'Invalid operation'], 400);
    }
}

function sendResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}
?>
