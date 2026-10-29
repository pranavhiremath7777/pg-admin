$loginBody = @{
    phoneOrEmail = "admin@stayhub.com"
    password = "admin123"
} | ConvertTo-Json

$login = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$token = $login.data.accessToken
$headers = @{
    Authorization = "Bearer $token"
    "Content-Type" = "application/json"
}

$propId = "65d86414-5a9f-45b8-9419-a63920beae68" # Koramangala (3 floors)

Write-Host "Test 1: Trying to create room on Floor 4 (should fail because max floors is 3)..."
$failBody = @{
    roomNumber = "402"
    floorNumber = 4
    roomType = "DOUBLE_SHARING"
    bedCount = 2
    baseRent = 8500
} | ConvertTo-Json

try {
    $res = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/inventory/rooms?propertyId=$propId" -Method Post -Headers $headers -Body $failBody
    Write-Host "Unexpected Success: $($res | ConvertTo-Json)"
} catch {
    Write-Host "Correctly Rejected: $($_.Exception.Message)"
    $stream = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($stream)
    Write-Host "Backend Response: $($reader.ReadToEnd())"
}

Write-Host "`nTest 2: Trying to create room on Floor 0 (should fail)..."
$failBody2 = @{
    roomNumber = "001"
    floorNumber = 0
    roomType = "DOUBLE_SHARING"
    bedCount = 2
    baseRent = 8500
} | ConvertTo-Json

try {
    $res = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/inventory/rooms?propertyId=$propId" -Method Post -Headers $headers -Body $failBody2
    Write-Host "Unexpected Success: $($res | ConvertTo-Json)"
} catch {
    Write-Host "Correctly Rejected: $($_.Exception.Message)"
    $stream = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($stream)
    Write-Host "Backend Response: $($reader.ReadToEnd())"
}
