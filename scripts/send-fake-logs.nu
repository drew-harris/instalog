#!/usr/bin/env nu

# Send fake logs to the ingest endpoint
# Usage: send-fake-logs.nu <count> <api_key> [base_url]

def main [
    count: int,               # Number of logs to send
    api_key: string,          # API key for the project
    base_url: string = "http://localhost:3000"  # Base URL
] {
    let endpoint = $"($base_url)/api/ingest"

    let levels = ["debug" "info" "warn" "error" "fatal"]
    let services = ["api-gateway" "auth-service" "user-service" "payment-service" "notification-service" "worker"]
    let methods = ["GET" "POST" "PUT" "DELETE" "PATCH"]
    let paths = ["/api/users" "/api/orders" "/api/products" "/api/auth/login" "/api/payments" "/health" "/api/notifications"]
    let status_codes = [200 201 204 400 401 403 404 500 502 503]
    let users = ["user_123" "user_456" "user_789" "admin_001" "guest_999"]

    let error_messages = [
        "Connection timeout after 30000ms"
        "Failed to parse JSON response"
        "Rate limit exceeded"
        "Invalid authentication token"
        "Database connection pool exhausted"
        "Service unavailable"
        "Request payload too large"
        "Duplicate entry for key"
    ]

    let info_messages = [
        "Request completed successfully"
        "User authenticated"
        "Cache hit for key"
        "Background job started"
        "Email sent successfully"
        "File uploaded"
        "Session created"
        "Webhook delivered"
    ]

    let debug_messages = [
        "Entering function processRequest"
        "Query executed in 45ms"
        "Cache miss, fetching from database"
        "Serializing response payload"
        "Validating request schema"
        "Loading configuration from environment"
    ]

    print $"Sending ($count) fake logs to ($endpoint) \(API key: ($api_key | str substring 0..8)...\)"
    print "----------------------------------------"

    for i in 1..($count + 1) {
        let level = $levels | get (random int 0..((($levels | length) - 1)))
        let service = $services | get (random int 0..((($services | length) - 1)))

        let message = if $level in ["error" "fatal"] {
            $error_messages | get (random int 0..((($error_messages | length) - 1)))
        } else if $level in ["info" "warn"] {
            $info_messages | get (random int 0..((($info_messages | length) - 1)))
        } else {
            $debug_messages | get (random int 0..((($debug_messages | length) - 1)))
        }

        let request_id = $"req_(random chars --length 16)"

        mut payload = {
            message: $message
            level: $level
            service: $service
            requestId: $request_id
        }

        # Add HTTP-related fields sometimes
        if (random bool) {
            let method = $methods | get (random int 0..((($methods | length) - 1)))
            let path = $paths | get (random int 0..((($paths | length) - 1)))
            let status = $status_codes | get (random int 0..((($status_codes | length) - 1)))
            let duration = random int 10..2010

            $payload = ($payload | insert http {
                method: $method
                path: $path
                statusCode: $status
                duration: $duration
            })
        }

        # Add user context sometimes
        if (random int 0..2) == 0 {
            let user_id = $users | get (random int 0..((($users | length) - 1)))
            $payload = ($payload | insert userId $user_id)
        }

        # Add tags sometimes
        if (random int 0..3) == 0 {
            $payload = ($payload | insert tags ["production" "east-us-1"])
        }

        # Add error details for error logs
        if $level in ["error" "fatal"] {
            $payload = ($payload | insert error {
                name: "Error"
                stack: $"Error: ($message)\n    at processRequest \(app.js:123\)\n    at handleRequest \(server.js:45\)"
            })
        }

        http post --content-type application/json -H ["x-api-key" $api_key] $endpoint $payload | ignore

        print $"[($i)/($count)] ($level): ($message)"
    }

    print "----------------------------------------"
    print $"Done! Sent ($count) logs."
}
