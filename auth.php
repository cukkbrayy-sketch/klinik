<?php
/**
 * API Endpoint for Authentication
 * Handles user login and session management
 */

require_once '../config/database.php';
require_once '../config/security.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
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
    $input = json_decode(file_get_contents('php://input'), true);
    
    if ($method === 'GET' && isset($_GET['csrf'])) {
        // Return CSRF token
        sendResponse(['csrf_token' => Security::getCSRFToken()]);
    } elseif ($method === 'POST') {
        handleLogin($conn, $input);
    } else {
        sendResponse(['error' => 'Method not allowed'], 405);
    }
    
} catch (Exception $e) {
    sendResponse(['error' => 'Server error: ' . $e->getMessage()], 500);
} finally {
    if (isset($db)) {
        $db->close();
    }
}

function handleLogin($conn, $input) {
    $role = isset($input['role']) ? $input['role'] : '';
    
    if (empty($role)) {
        sendResponse(['error' => 'Role is required'], 400);
    }
    
    if ($role === 'pasien') {
        // Patient login - direct access without credentials
        $sessionToken = bin2hex(random_bytes(32));
        
        sendResponse([
            'success' => true,
            'message' => 'Login successful',
            'role' => 'pasien',
            'token' => $sessionToken,
            'user' => [
                'role' => 'pasien',
                'name' => 'Pasien'
            ]
        ]);
        
    } elseif ($role === 'admin') {
        $email = isset($input['email']) ? trim($input['email']) : '';
        $password = isset($input['password']) ? $input['password'] : '';
        
        if (empty($email) || empty($password)) {
            sendResponse(['error' => 'Email and password are required for admin login'], 400);
        }
        
        // Check admin credentials in database
        $stmt = $conn->prepare("SELECT * FROM users WHERE email = ? AND role = 'admin'");
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows === 0) {
            sendResponse(['error' => 'Invalid admin credentials'], 401);
        }
        
        $user = $result->fetch_assoc();
        
        if (!password_verify($password, $user['password'])) {
            sendResponse(['error' => 'Invalid admin credentials'], 401);
        }
        
        // Generate simple session token (in production, use JWT)
        $sessionToken = bin2hex(random_bytes(32));
        
        sendResponse([
            'success' => true,
            'message' => 'Login successful',
            'role' => 'admin',
            'token' => $sessionToken,
            'user' => [
                'id' => $user['id'],
                'email' => $user['email'],
                'role' => $user['role'],
                'name' => 'Admin'
            ]
        ]);
        
    } else {
        sendResponse(['error' => 'Invalid role'], 400);
    }
}

function sendResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}
?>
