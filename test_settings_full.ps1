$login = Get-Content 'C:\Users\prana\.gemini\antigravity-ide\brain\8bd8a3e6-65a3-4781-a402-1fa92e5056da\scratch\login.json' | curl.exe -s -X POST http://localhost:8080/api/v1/auth/login -H 'Content-Type: application/json' -d '@-' | ConvertFrom-Json
$token = $login.data.accessToken
$headers = @{ 
    "Authorization" = "Bearer $token";
    "Content-Type" = "application/json"
}

Write-Host "=== 1. FETCH ALL ACTIVE PROPERTIES / BRANCHES ==="
$props = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/properties" -Headers $headers).data
Write-Host "Total Branches Configured: $($props.Count)"
$props | Select-Object name, propertyCode, managerName, totalFloors, noticePeriodDays, lateFeePerDay, billingCycleDay | Format-Table

$korId = ($props | Where-Object { $_.propertyCode -eq "SH-KOR-01" }).id
$hsrId = ($props | Where-Object { $_.propertyCode -eq "SH-HSR-02" }).id

Write-Host "`n=== 2. AUDIT KORAMANGALA BRANCH SETTINGS (GET /properties/$korId) ==="
$kor = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/properties/$korId" -Headers $headers).data
$kor | Select-Object name, propertyCode, addressLine, city, state, pincode, managerName, managerPhone, totalFloors, noticePeriodDays, lateFeePerDay, billingCycleDay | Format-List

Write-Host "`n=== 3. AUDIT HSR LAYOUT BRANCH SETTINGS (GET /properties/$hsrId) ==="
$hsr = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/properties/$hsrId" -Headers $headers).data
$hsr | Select-Object name, propertyCode, addressLine, city, state, pincode, managerName, managerPhone, totalFloors, noticePeriodDays, lateFeePerDay, billingCycleDay | Format-List

Write-Host "`n=== 4. UPDATE SETTINGS ON KORAMANGALA (PUT /properties/$korId) ==="
$korUpdate = @{
    name = "Koramangala Tech-Hub Co-Living"
    addressLine = "80 Feet Road, 4th Block, Koramangala"
    city = "Bengaluru"
    state = "Karnataka"
    pincode = "560034"
    managerName = "Rajesh Kumar (Senior Cluster Head)"
    managerPhone = "9876543211"
    totalFloors = 5
    noticePeriodDays = 45
    lateFeePerDay = 150.00
    billingCycleDay = 5
} | ConvertTo-Json

$korUpdated = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/properties/$korId" -Method Put -Headers $headers -Body $korUpdate).data
Write-Host "Successfully updated: '$($korUpdated.name)'"
Write-Host "New Notice Period: $($korUpdated.noticePeriodDays) days"
Write-Host "New Late Fee: Rs $($korUpdated.lateFeePerDay)/day"
Write-Host "New Billing Cycle: $($korUpdated.billingCycleDay)th of month"
Write-Host "New Floors: $($korUpdated.totalFloors)"

Write-Host "`n=== 5. VERIFY PERSISTENCE VIA SEPARATE GET CALL ==="
$korVerify = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/properties/$korId" -Headers $headers).data
if ($korVerify.name -eq "Koramangala Tech-Hub Co-Living" -and $korVerify.noticePeriodDays -eq 45 -and $korVerify.totalFloors -eq 5) {
    Write-Host "Persistence Verified: All updated settings correctly saved in PostgreSQL!" -ForegroundColor Green
} else {
    Write-Host "Persistence Verification FAILED!" -ForegroundColor Red
}

Write-Host "`n=== 6. UPDATE SETTINGS ON HSR LAYOUT (PUT /properties/$hsrId) ==="
$hsrUpdate = @{
    name = "HSR Layout Luxury Suites & Co-Living"
    addressLine = "27th Main Road, Sector 1, HSR Layout"
    city = "Bengaluru"
    state = "Karnataka"
    pincode = "560102"
    managerName = "Suresh Nair"
    managerPhone = "9876543222"
    totalFloors = 4
    noticePeriodDays = 60
    lateFeePerDay = 200.00
    billingCycleDay = 10
} | ConvertTo-Json

$hsrUpdated = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/properties/$hsrId" -Method Put -Headers $headers -Body $hsrUpdate).data
Write-Host "Successfully updated HSR: '$($hsrUpdated.name)'"
Write-Host "HSR Notice Period: $($hsrUpdated.noticePeriodDays) days, Late Fee: Rs $($hsrUpdated.lateFeePerDay)"

Write-Host "`n=== 7. RESTORE ORIGINAL BASELINE SETTINGS ==="
$korRestore = @{
    name = "Koramangala Main Branch"
    addressLine = "80 Feet Road, 4th Block, Koramangala"
    city = "Bengaluru"
    state = "Karnataka"
    pincode = "560034"
    managerName = "Rajesh Kumar"
    managerPhone = "9876543211"
    totalFloors = 3
    noticePeriodDays = 30
    lateFeePerDay = 100.00
    billingCycleDay = 1
} | ConvertTo-Json
$null = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/properties/$korId" -Method Put -Headers $headers -Body $korRestore

$hsrRestore = @{
    name = "HSR Layout Luxury Branch"
    addressLine = "27th Main Road, Sector 1, HSR Layout"
    city = "Bengaluru"
    state = "Karnataka"
    pincode = "560102"
    managerName = "Suresh Nair"
    managerPhone = "9876543222"
    totalFloors = 4
    noticePeriodDays = 30
    lateFeePerDay = 100.00
    billingCycleDay = 1
} | ConvertTo-Json
$null = Invoke-RestMethod -Uri "http://localhost:8080/api/v1/properties/$hsrId" -Method Put -Headers $headers -Body $hsrRestore

Write-Host "Both branches successfully restored to standard operating baselines."

Write-Host "`n=== 8. FINAL STATUS CHECK ==="
$finalProps = (Invoke-RestMethod -Uri "http://localhost:8080/api/v1/properties" -Headers $headers).data
$finalProps | Select-Object name, propertyCode, managerName, totalFloors, noticePeriodDays, lateFeePerDay, billingCycleDay | Format-Table
