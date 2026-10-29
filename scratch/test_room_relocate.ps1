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

Write-Host "Test: Relocating Room 401 to Floor 3 (valid floor within 3-floor building)..."
$updateBody = @{
    floorNumber = 3
    roomNumber = "303"
} | ConvertTo-Json

$res = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/inventory/rooms/$room401Id" -Method Put -Headers $headers -Body $updateBody
Write-Host "Relocate Result: $($res.success) - Room: $($res.data.roomNumber) on Floor: $($res.data.floorNumber)"

Write-Host "`nChecking current rooms for Koramangala Main Branch..."
$propId = "65d86414-5a9f-45b8-9419-a63920beae68"
$rooms = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/inventory/rooms?propertyId=$propId" -Headers $headers).data
$rooms | Select-Object roomNumber, floorNumber, roomType, @{Name="BedCount"; Expression={$_.beds.Count}} | Format-Table
