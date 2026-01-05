#!/bin/bash

# Send fake logs to the ingest endpoint
# Usage: ./scripts/send-fake-logs.sh [count] [base_url]

COUNT=${1:-10}
BASE_URL=${2:-"http://localhost:3000"}
ENDPOINT="$BASE_URL/api/ingest"

# Arrays of sample data
LEVELS=("debug" "info" "warn" "error" "fatal")
SERVICES=("api-gateway" "auth-service" "user-service" "payment-service" "notification-service" "worker")
METHODS=("GET" "POST" "PUT" "DELETE" "PATCH")
PATHS=("/api/users" "/api/orders" "/api/products" "/api/auth/login" "/api/payments" "/health" "/api/notifications")
STATUS_CODES=(200 201 204 400 401 403 404 500 502 503)
USERS=("user_123" "user_456" "user_789" "admin_001" "guest_999")

# Sample error messages
ERROR_MESSAGES=(
  "Connection timeout after 30000ms"
  "Failed to parse JSON response"
  "Rate limit exceeded"
  "Invalid authentication token"
  "Database connection pool exhausted"
  "Service unavailable"
  "Request payload too large"
  "Duplicate entry for key"
)

# Sample info messages
INFO_MESSAGES=(
  "Request completed successfully"
  "User authenticated"
  "Cache hit for key"
  "Background job started"
  "Email sent successfully"
  "File uploaded"
  "Session created"
  "Webhook delivered"
)

# Sample debug messages
DEBUG_MESSAGES=(
  "Entering function processRequest"
  "Query executed in 45ms"
  "Cache miss, fetching from database"
  "Serializing response payload"
  "Validating request schema"
  "Loading configuration from environment"
)

# Function to get random element from array
random_element() {
  local arr=("$@")
  echo "${arr[$RANDOM % ${#arr[@]}]}"
}

# Function to generate random request ID
random_request_id() {
  echo "req_$(cat /dev/urandom | LC_ALL=C tr -dc 'a-f0-9' | fold -w 16 | head -n 1)"
}

# Function to generate random duration (ms)
random_duration() {
  echo $((RANDOM % 2000 + 10))
}

echo "Sending $COUNT fake logs to $ENDPOINT"
echo "----------------------------------------"

for i in $(seq 1 $COUNT); do
  LEVEL=$(random_element "${LEVELS[@]}")
  SERVICE=$(random_element "${SERVICES[@]}")
  
  # Select message based on level
  case $LEVEL in
    "error"|"fatal")
      MESSAGE=$(random_element "${ERROR_MESSAGES[@]}")
      ;;
    "info"|"warn")
      MESSAGE=$(random_element "${INFO_MESSAGES[@]}")
      ;;
    *)
      MESSAGE=$(random_element "${DEBUG_MESSAGES[@]}")
      ;;
  esac
  
  # Build JSON payload with varying fields based on log type
  REQUEST_ID=$(random_request_id)
  
  # Randomly decide which optional fields to include
  PAYLOAD="{\"message\": \"$MESSAGE\", \"level\": \"$LEVEL\", \"service\": \"$SERVICE\", \"requestId\": \"$REQUEST_ID\""
  
  # Add HTTP-related fields sometimes
  if [ $((RANDOM % 2)) -eq 0 ]; then
    METHOD=$(random_element "${METHODS[@]}")
    PATH=$(random_element "${PATHS[@]}")
    STATUS=$(random_element "${STATUS_CODES[@]}")
    DURATION=$(random_duration)
    PAYLOAD="$PAYLOAD, \"http\": {\"method\": \"$METHOD\", \"path\": \"$PATH\", \"statusCode\": $STATUS, \"duration\": $DURATION}"
  fi
  
  # Add user context sometimes
  if [ $((RANDOM % 3)) -eq 0 ]; then
    USER_ID=$(random_element "${USERS[@]}")
    PAYLOAD="$PAYLOAD, \"userId\": \"$USER_ID\""
  fi
  
  # Add tags sometimes
  if [ $((RANDOM % 4)) -eq 0 ]; then
    PAYLOAD="$PAYLOAD, \"tags\": [\"production\", \"east-us-1\"]"
  fi
  
  # Add error details for error logs
  if [ "$LEVEL" = "error" ] || [ "$LEVEL" = "fatal" ]; then
    PAYLOAD="$PAYLOAD, \"error\": {\"name\": \"Error\", \"stack\": \"Error: $MESSAGE\\n    at processRequest (app.js:123)\\n    at handleRequest (server.js:45)\"}"
  fi
  
  PAYLOAD="$PAYLOAD}"
  
  # Send the request
  RESPONSE=$(curl -s -X POST "$ENDPOINT" \
    -H "Content-Type: application/json" \
    -d "$PAYLOAD")
  
  echo "[$i/$COUNT] $LEVEL: $MESSAGE"
  
  # Small delay to avoid overwhelming the server
  sleep 0.1
done

echo "----------------------------------------"
echo "Done! Sent $COUNT logs."
