$loginBody = @{
    phoneOrEmail = "admin@stayhub.com"
    password = "admin123"
} | ConvertTo-Json

$login = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$token = $login.data.accessToken
$headers = @{
    Authorization = "Bearer $token"
}

$props = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/properties" -Headers $headers).data
foreach ($p in $props) {
    Write-Host "=== Property: $($p.name) (ID: $($p.id)) | Total Floors: $($p.totalFloors) ==="
    $rooms = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/inventory/rooms?propertyId=$($p.id)" -Headers $headers).data
    $rooms | Select-Object id, roomNumber, floorNumber, roomType, @{Name="BedCount"; Expression={$_.beds.Count}} | Format-Table
}
