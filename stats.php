<?php
/**
 * API Endpoint for Statistics
 * Provides dashboard statistics and analytics
 */

require_once '../config/database.php';
require_once '../config/security.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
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
    
    if ($method === 'GET') {
        handleGet($conn);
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

function handleGet($conn) {
    $type = isset($_GET['type']) ? $_GET['type'] : 'general';
    
    switch ($type) {
        case 'general':
            getGeneralStats($conn);
            break;
        case 'by_poli':
            getStatsByPoli($conn);
            break;
        case 'by_status':
            getStatsByStatus($conn);
            break;
        default:
            sendResponse(['error' => 'Invalid statistics type'], 400);
    }
}

function getGeneralStats($conn) {
    // Total doctors
    $totalResult = $conn->query("SELECT COUNT(*) as total FROM jadwal_dokter");
    $total = $totalResult->fetch_assoc()['total'];
    
    // Count by status
    $statusQuery = "SELECT status, COUNT(*) as count FROM jadwal_dokter GROUP BY status";
    $statusResult = $conn->query($statusQuery);
    
    $statusCounts = [
        'Hadir' => 0,
        'Libur' => 0,
        'Terlambat' => 0,
        'Reguler' => 0
    ];
    
    while ($row = $statusResult->fetch_assoc()) {
        $statusCounts[$row['status']] = (int)$row['count'];
    }
    
    // Today's schedules
    $today = date('Y-m-d');
    $todayQuery = "SELECT COUNT(*) as today_count FROM jadwal_dokter WHERE DATE(tanggal) = DATE(?) OR tanggal IS NULL";
    $stmt = $conn->prepare($todayQuery);
    $stmt->bind_param("s", $today);
    $stmt->execute();
    $todayResult = $stmt->get_result();
    $todayCount = $todayResult->fetch_assoc()['today_count'];
    
    sendResponse([
        'total' => (int)$total,
        'by_status' => $statusCounts,
        'today_count' => (int)$todayCount,
        'present_today' => $statusCounts['Hadir'],
        'on_leave' => $statusCounts['Libur'],
        'late' => $statusCounts['Terlambat']
    ]);
}

function getStatsByPoli($conn) {
    $query = "SELECT poli, status, COUNT(*) as count 
              FROM jadwal_dokter 
              GROUP BY poli, status 
              ORDER BY poli";
    
    $result = $conn->query($query);
    $poliStats = [];
    
    while ($row = $result->fetch_assoc()) {
        $poli = $row['poli'];
        $status = $row['status'];
        $count = (int)$row['count'];
        
        if (!isset($poliStats[$poli])) {
            $poliStats[$poli] = [
                'Hadir' => 0,
                'Libur' => 0,
                'Terlambat' => 0,
                'Reguler' => 0,
                'total' => 0
            ];
        }
        
        $poliStats[$poli][$status] = $count;
        $poliStats[$poli]['total'] += $count;
    }
    
    sendResponse(['data' => $poliStats]);
}

function getStatsByStatus($conn) {
    $query = "SELECT status, COUNT(*) as count 
              FROM jadwal_dokter 
              GROUP BY status 
              ORDER BY count DESC";
    
    $result = $conn->query($query);
    $statusStats = [];
    
    while ($row = $result->fetch_assoc()) {
        $statusStats[] = [
            'status' => $row['status'],
            'count' => (int)$row['count']
        ];
    }
    
    sendResponse(['data' => $statusStats]);
}

function sendResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}
?>
