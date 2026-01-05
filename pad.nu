###

#@ Make user
http post --content-type application/json  "localhost:3000/api/admin/users" {
    username: "jimothy1",
    password: "jimothy4",
} | to json | jq


#@ typecheck
print "Running typecheck..."
let output = bun run --bun tsc --pretty --noEmit o+e>|
if $output != "" {
    print $output
} else {
    print "no issues"
}
