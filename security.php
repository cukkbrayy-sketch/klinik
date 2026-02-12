<?php
/**
 * Security Configuration and Helper Functions
 * CSRF Protection, XSS Protection, Input Validation
 */

class Security {
    private static $csrfToken;
    
    /**
     * Initialize security measures
     */
    public static function init() {
        session_start();
        self::initCSRF();
        self::setSecurityHeaders();
    }
    
    /**
     * Initialize CSRF protection
     */
    private static function initCSRF() {
        if (!isset($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }
        self::$csrfToken = $_SESSION['csrf_token'];
    }
    
    /**
     * Get CSRF token
     */
    public static function getCSRFToken() {
        return self::$csrfToken;
    }
    
    /**
     * Validate CSRF token
     */
    public static function validateCSRF($token) {
        return hash_equals($_SESSION['csrf_token'], $token);
    }
    
    /**
     * Set security headers
     */
    private static function setSecurityHeaders() {
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: DENY');
        header('X-XSS-Protection: 1; mode=block');
        header('Referrer-Policy: strict-origin-when-cross-origin');
        header('Content-Security-Policy: default-src \'self\'; script-src \'self\' https://cdn.jsdelivr.net; style-src \'self\' https://cdn.jsdelivr.net https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src \'self\' data:;');
    }
    
    /**
     * Sanitize input data
     */
    public static function sanitize($input) {
        if (is_array($input)) {
            return array_map([self::class, 'sanitize'], $input);
        }
        return htmlspecialchars(trim($input), ENT_QUOTES, 'UTF-8');
    }
    
    /**
     * Validate email
     */
    public static function validateEmail($email) {
        return filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
    }
    
    /**
     * Validate required fields
     */
    public static function validateRequired($data, $required) {
        $missing = [];
        foreach ($required as $field) {
            if (empty($data[$field])) {
                $missing[] = $field;
            }
        }
        return $missing;
    }
    
    /**
     * Generate secure password hash
     */
    public static function hashPassword($password) {
        return password_hash($password, PASSWORD_ARGON2ID);
    }
    
    /**
     * Verify password
     */
    public static function verifyPassword($password, $hash) {
        return password_verify($password, $hash);
    }
    
    /**
     * Rate limiting for login attempts
     */
    public static function checkRateLimit($key, $maxAttempts = 5, $window = 900) {
        $cacheKey = "rate_limit_{$key}";
        
        if (!isset($_SESSION[$cacheKey])) {
            $_SESSION[$cacheKey] = ['attempts' => 0, 'first_attempt' => time()];
        }
        
        $data = $_SESSION[$cacheKey];
        
        // Reset if window has passed
        if (time() - $data['first_attempt'] > $window) {
            $_SESSION[$cacheKey] = ['attempts' => 1, 'first_attempt' => time()];
            return true;
        }
        
        // Check if exceeded max attempts
        if ($data['attempts'] >= $maxAttempts) {
            return false;
        }
        
        // Increment attempts
        $_SESSION[$cacheKey]['attempts']++;
        return true;
    }
    
    /**
     * Log security events
     */
    public static function logEvent($event, $data = []) {
        $logEntry = [
            'timestamp' => date('Y-m-d H:i:s'),
            'event' => $event,
            'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
            'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown',
            'data' => $data
        ];
        
        $logFile = __DIR__ . '/../logs/security.log';
        $logDir = dirname($logFile);
        
        if (!is_dir($logDir)) {
            mkdir($logDir, 0755, true);
        }
        
        file_put_contents($logFile, json_encode($logEntry) . "\n", FILE_APPEND | LOCK_EX);
    }
    
    /**
     * Check if request is AJAX
     */
    public static function isAjaxRequest() {
        return !empty($_SERVER['HTTP_X_REQUESTED_WITH']) && 
               strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest';
    }
    
    /**
     * Validate request method
     */
    public static function validateRequestMethod($allowedMethods) {
        $method = $_SERVER['REQUEST_METHOD'];
        if (!in_array($method, $allowedMethods)) {
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            exit;
        }
    }
}

// Initialize security for all API requests
Security::init();
?>
