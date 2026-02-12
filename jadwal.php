<?php
/**
 * API Endpoint for Doctor Schedules
 * Handles CRUD operations for jadwal_dokter table
 * Production-ready with security features
 */

require_once '../config/database.php';
require_once '../config/security.php';

// Initialize security (session & CSRF)
Security::init();

// Set security headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-CSRF-Token');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    $db = new Database();
    $conn = $db->getConnection();
    
    $method = $_SERVER['REQUEST_METHOD'];
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate CSRF for POST/PUT/DELETE requests
    if (in_array($method, ['POST', 'PUT', 'DELETE'])) {
        $csrfToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
        if (!Security::validateCSRF($csrfToken)) {
            Security::logEvent('CSRF_INVALID', ['method' => $method]);
            sendResponse(['error' => 'Invalid CSRF token'], 403);
        }
    }
    
    // Sanitize input data
    if ($input) {
        $input = Security::sanitize($input);
    }
    
    switch ($method) {
        case 'GET':
            handleGet($conn);
            break;
        case 'POST':
            handlePost($conn, $input);
            break;
        case 'PUT':
            handlePut($conn, $input);
            break;
        case 'DELETE':
            handleDelete($conn, $input);
            break;
        default:
            sendResponse(['error' => 'Method not allowed'], 405);
    }
    
} catch (Exception $e) {
    Security::logEvent('API_ERROR', ['error' => $e->getMessage()]);
    sendResponse(['error' => 'Server error'], 500);
} finally {
    if (isset($db)) {
        $db->close();
    }
}

function handleGet($conn) {
    $search = isset($_GET['search']) ? Security::sanitize($_GET['search']) : '';
    $status = isset($_GET['status']) ? Security::sanitize($_GET['status']) : '';
    $poli = isset($_GET['poli']) ? Security::sanitize($_GET['poli']) : '';
    
    // Validate status values
    $validStatuses = ['Hadir', 'Libur', 'Terlambat', 'Reguler', 'Cuti'];
    if (!empty($status) && !in_array($status, $validStatuses)) {
        sendResponse(['error' => 'Invalid status value'], 400);
    }
    
    $sql = "SELECT * FROM jadwal_dokter WHERE 1=1";
    $params = [];
    $types = '';
    
    if (!empty($search)) {
        $sql .= " AND (nama LIKE ? OR poli LIKE ?)";
        $searchParam = "%$search%";
        $params[] = $searchParam;
        $params[] = $searchParam;
        $types .= 'ss';
    }
    
    if (!empty($status)) {
        $sql .= " AND status = ?";
        $params[] = $status;
        $types .= 's';
    }
    
    if (!empty($poli)) {
        $sql .= " AND poli = ?";
        $params[] = $poli;
        $types .= 's';
    }
    
    $sql .= " ORDER BY created_at DESC";
    
    if (!empty($params)) {
        $stmt = $conn->prepare($sql);
        $stmt->bind_param($types, ...$params);
        $stmt->execute();
        $result = $stmt->get_result();
    } else {
        $result = $conn->query($sql);
    }
    
    $jadwal = [];
    while ($row = $result->fetch_assoc()) {
        $jadwal[] = $row;
    }
    
    Security::logEvent('JADWAL_VIEW', ['count' => count($jadwal)]);
    sendResponse(['data' => $jadwal]);
}

function handlePost($conn, $input) {
    // Validate required fields
    $required = ['nama', 'poli', 'jam', 'hari'];
    $missing = Security::validateRequired($input, $required);
    
    if (!empty($missing)) {
        sendResponse(['error' => 'Missing required fields: ' . implode(', ', $missing)], 400);
    }
    
    // Validate field lengths
    if (strlen($input['nama']) > 100) {
        sendResponse(['error' => 'Nama dokter terlalu panjang (max 100 karakter)'], 400);
    }
    
    if (strlen($input['poli']) > 100) {
        sendResponse(['error' => 'Poli terlalu panjang (max 100 karakter)'], 400);
    }
    
    if (strlen($input['jam']) > 50) {
        sendResponse(['error' => 'Jam praktik terlalu panjang (max 50 karakter)'], 400);
    }
    
    $nama = $input['nama'];
    $poli = $input['poli'];
    $jam = $input['jam'];
    $hari = $input['hari'];
    $tanggal = isset($input['tanggal']) ? $input['tanggal'] : null;
    $status = isset($input['status']) ? $input['status'] : 'Hadir';
    $keterangan = isset($input['keterangan']) ? $input['keterangan'] : null;
    
    // Validate hari
    $validHari = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    if (!in_array($hari, $validHari)) {
        sendResponse(['error' => 'Hari tidak valid'], 400);
    }
    
    // Validate status
    $validStatuses = ['Hadir', 'Libur', 'Terlambat', 'Reguler', 'Cuti'];
    if (!in_array($status, $validStatuses)) {
        $status = 'Hadir';
    }
    
    // Validate date format
    if ($tanggal && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $tanggal)) {
        sendResponse(['error' => 'Format tanggal tidak valid (YYYY-MM-DD)'], 400);
    }
    
    $stmt = $conn->prepare("INSERT INTO jadwal_dokter (nama, poli, jam, hari, tanggal, status, keterangan) VALUES (?, ?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("sssssss", $nama, $poli, $jam, $hari, $tanggal, $status, $keterangan);
    
    if ($stmt->execute()) {
        $id = $conn->insert_id;
        
        // Add to notification history
        addNotification($conn, 'Tambah', "Dokter $nama ditambahkan", [
            'nama' => $nama,
            'poli' => $poli,
            'jam' => $jam,
            'hari' => $hari,
            'status' => $status
        ]);
        
        Security::logEvent('JADWAL_ADD', ['id' => $id, 'nama' => $nama]);
        sendResponse([
            'success' => true,
            'message' => 'Jadwal berhasil ditambahkan',
            'id' => $id
        ]);
    } else {
        sendResponse(['error' => 'Failed to add schedule'], 500);
    }
}

function handlePut($conn, $input) {
    if (!isset($input['id'])) {
        sendResponse(['error' => 'ID is required'], 400);
    }
    
    $id = (int)$input['id'];
    
    // Validate ID
    if ($id <= 0) {
        sendResponse(['error' => 'Invalid ID'], 400);
    }
    
    // Get existing data for notification
    $existing = $conn->query("SELECT * FROM jadwal_dokter WHERE id = $id")->fetch_assoc();
    if (!$existing) {
        sendResponse(['error' => 'Schedule not found'], 404);
    }
    
    $nama = isset($input['nama']) ? $input['nama'] : $existing['nama'];
    $poli = isset($input['poli']) ? $input['poli'] : $existing['poli'];
    $jam = isset($input['jam']) ? $input['jam'] : $existing['jam'];
    $hari = isset($input['hari']) ? $input['hari'] : $existing['hari'];
    $tanggal = isset($input['tanggal']) ? $input['tanggal'] : $existing['tanggal'];
    $status = isset($input['status']) ? $input['status'] : $existing['status'];
    $keterangan = isset($input['keterangan']) ? $input['keterangan'] : $existing['keterangan'];
    
    // Validate hari
    $validHari = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
    if (!in_array($hari, $validHari)) {
        sendResponse(['error' => 'Hari tidak valid'], 400);
    }
    
    // Validate status
    $validStatuses = ['Hadir', 'Libur', 'Terlambat', 'Reguler', 'Cuti'];
    if (!in_array($status, $validStatuses)) {
        $status = 'Hadir';
    }
    
    // Validate date format
    if ($tanggal && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $tanggal)) {
        sendResponse(['error' => 'Format tanggal tidak valid (YYYY-MM-DD)'], 400);
    }
    
    $stmt = $conn->prepare("UPDATE jadwal_dokter SET nama = ?, poli = ?, jam = ?, hari = ?, tanggal = ?, status = ?, keterangan = ? WHERE id = ?");
    $stmt->bind_param("sssssssi", $nama, $poli, $jam, $hari, $tanggal, $status, $keterangan, $id);
    
    if ($stmt->execute()) {
        // Add to notification history
        addNotification($conn, 'Ubah', "Jadwal dokter $nama diubah", [
            'old_data' => $existing,
            'new_data' => [
                'nama' => $nama,
                'poli' => $poli,
                'jam' => $jam,
                'hari' => $hari,
                'status' => $status
            ]
        ]);
        
        Security::logEvent('JADWAL_UPDATE', ['id' => $id, 'nama' => $nama]);
        sendResponse([
            'success' => true,
            'message' => 'Jadwal berhasil diperbarui'
        ]);
    } else {
        sendResponse(['error' => 'Failed to update schedule'], 500);
    }
}

function handleDelete($conn, $input) {
    if (!isset($input['id'])) {
        sendResponse(['error' => 'ID is required'], 400);
    }
    
    $id = (int)$input['id'];
    
    // Validate ID
    if ($id <= 0) {
        sendResponse(['error' => 'Invalid ID'], 400);
    }
    
    // Get existing data for notification
    $existing = $conn->query("SELECT * FROM jadwal_dokter WHERE id = $id")->fetch_assoc();
    if (!$existing) {
        sendResponse(['error' => 'Schedule not found'], 404);
    }
    
    $stmt = $conn->prepare("DELETE FROM jadwal_dokter WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        // Add to notification history
        addNotification($conn, 'Hapus', "Jadwal dokter {$existing['nama']} dihapus", $existing);
        
        Security::logEvent('JADWAL_DELETE', ['id' => $id, 'nama' => $existing['nama']]);
        sendResponse([
            'success' => true,
            'message' => 'Jadwal berhasil dihapus'
        ]);
    } else {
        sendResponse(['error' => 'Failed to delete schedule'], 500);
    }
}

function addNotification($conn, $type, $message, $data) {
    $jsonData = json_encode($data);
    $ipAddress = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    
    $stmt = $conn->prepare("INSERT INTO notification_history (type, message, data_dokter, ip_address) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("ssss", $type, $message, $jsonData, $ipAddress);
    $stmt->execute();
}

function sendResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit;
}
?>
