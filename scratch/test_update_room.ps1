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

$room401Id = "aa9cdb5a-5137-4f61-88c4-b6102148bc67"

Write-Host "Test: Trying to move Room 401 to Floor 5 (should fail)..."
$updateFail = @{
    floorNumber = 5
} | ConvertTo-Json

try {
    $res = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/inventory/rooms/$room401Id" -Method Put -Headers $headers -Body $updateFail
    Write-Host "Unexpected Success: $($res | ConvertTo-Json)"
} catch {
    Write-Host "Correctly Rejected: $($_.Exception.Message)"
    $stream = $_.Exception.Response.GetResponseStream()
    $reader = New-Object System.IO.StreamReader($stream)
    Write-Host "Backend Response: $($reader.ReadToEnd())"
}
