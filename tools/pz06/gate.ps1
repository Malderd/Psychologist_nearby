param([string]$Accepted='92bf770',[string]$Checked='39afa09')
$inv = [Globalization.CultureInfo]::InvariantCulture
function P95Series($v) {
    $data = Import-Csv "$PSScriptRoot\results\$v-measure.csv" | Where-Object mode -eq 'load'
    foreach ($g in ($data | Group-Object run)) {
        $a = @($g.Group | ForEach-Object {[double]::Parse($_.ms,$inv)} | Sort-Object)
        $a[[int][math]::Ceiling($a.Count*0.95)-1]
    }
}
$a = @(P95Series $Accepted)
$b = @(P95Series $Checked)
$maxA = ($a | Measure-Object -Maximum).Maximum
$minA = ($a | Measure-Object -Minimum).Minimum
$maxB = ($b | Measure-Object -Maximum).Maximum
$margin = [math]::Max(0.20*$maxA,$maxA-$minA)
$limit = $maxA+$margin
$all = @(Import-Csv "$PSScriptRoot\results\$Checked-measure.csv")
$correct = @($all | Where-Object correct -ne 'True').Count -eq 0 -and $all.Count -eq 120
Write-Host "QUALITY GATE v2 | accepted=$Accepted | checked=$Checked"
Write-Host "Scenario: 20 concurrent requests, 3 runs; metric: worst p95 (ms)"
Write-Host ("Baseline p95 max={0:F2}; min={1:F2}; margin={2:F2}; threshold={3:F2}" -f $maxA,$minA,$margin,$limit)
Write-Host ("Checked p95 max={0:F2}; correctness={1}" -f $maxB,$correct)
Write-Host "NFR-05: $(if($correct -and $maxB -le 2000){'PASS'}else{'FAIL'})"
Write-Host "Regression gate: $(if($correct -and $maxB -le $limit){'PASS'}else{'FAIL'})"
