$ErrorActionPreference = 'Stop'
$sheetDir = 'D:\code\sfhp\tools\contact_sheets'
$src = 'C:\Users\fengkao\Desktop\素材'
$man = Import-Csv -LiteralPath (Join-Path $sheetDir 'manifest.csv')

$assign = @{
    '实训大楼、校门、艺术楼' = @{
        '实训大楼' = @(3,4,5,6,7,11,13,14,17,21,22,24,25,27,28,29,35,39,40,41,43,44,45,47,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66)
        '校门'     = @(9,10,12,15,18,19,20,26,30,34,38,42,67)
        '艺术楼'   = @(0,1,2,8,16,23,31,32,33,36,37,46,48)
    }
    '体育馆、舞台、操场' = @{
        '体育馆' = @(2,7,10,16,17,18,19,20,21,22,23,25,26,28,29,31,36,37,39,40,41,43,45,48,50,52,53,54,55,56,57,58,59,64,66,71,75,76,80,81,82)
        '舞台'   = @(30,32,33,42,44,46,60,61,62,63,65,67,74,77,78,79)
        '操场'   = @(0,1,3,4,5,6,8,9,11,12,13,14,15,24,27,34,35,38,47,49,51,68,69,70,72,73)
    }
    '小树林、东坡塘、亭子' = @{
        '小树林' = @(1,2,3,8,10,11,22,27,29,30,31,32,33,36,40,41,42,43,44,50)
        '东坡塘' = @(0,4,5,6,12,13,16,17,18,19,20,21,23,24,25,26,28,57)
        '亭子'   = @(7,9,14,15,34,35,37,38,39,45,46,47,48,49,51,52,53,54,55,56,58,59,60,61,62)
    }
}

foreach ($fd in $assign.Keys) {
    $from = Join-Path $src $fd
    foreach ($tgt in $assign[$fd].Keys) {
        $dest = Join-Path $src $tgt
        New-Item -ItemType Directory -Force -Path $dest | Out-Null
        foreach ($i in $assign[$fd][$tgt]) {
            $row = $man | Where-Object { $_.folder -eq $fd -and [int]$_.index -eq $i } | Select-Object -First 1
            if (-not $row) { Write-Output "MISSING $fd [$i]"; continue }
            Move-Item -LiteralPath (Join-Path $from $row.file) -Destination $dest
        }
    }
    $left = Get-ChildItem -LiteralPath $from -Force
    if ($left.Count -eq 0) {
        Remove-Item -LiteralPath $from
        Write-Output "REMOVED empty: $fd"
    } else {
        Write-Output "STILL HAS $($left.Count) files: $fd"
    }
}

Write-Output '--- 结果统计 ---'
Get-ChildItem -LiteralPath $src -Directory | ForEach-Object {
    '{0} : {1}' -f $_.Name, (Get-ChildItem -LiteralPath $_.FullName -File).Count
}
