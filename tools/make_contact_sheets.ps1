Add-Type -AssemblyName System.Drawing
$src = 'C:\Users\fengkao\Desktop\素材'
$out = 'D:\code\sfhp\tools\contact_sheets'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$folders = @('实训大楼、校门、艺术楼', '体育馆、舞台、操场', '小树林、东坡塘、亭子')
$manifest = @()
foreach ($fd in $folders) {
    $files = Get-ChildItem -LiteralPath (Join-Path $src $fd) -File | Sort-Object Name
    $idx = 0; $sheet = 0
    while ($idx -lt $files.Count) {
        $sheet++
        $cols = 5; $rows = 4; $cell = 240; $labelH = 22
        $bmp = New-Object System.Drawing.Bitmap ($cols * $cell), ($rows * ($cell + $labelH))
        $g = [System.Drawing.Graphics]::FromImage($bmp)
        $g.InterpolationMode = 'HighQualityBicubic'
        $g.Clear([System.Drawing.Color]::FromArgb(235, 235, 235))
        $font = New-Object System.Drawing.Font 'Arial', 11, ([System.Drawing.FontStyle]::Bold)
        $brush = [System.Drawing.Brushes]::Black
        for ($r = 0; $r -lt $rows -and $idx -lt $files.Count; $r++) {
            for ($c = 0; $c -lt $cols -and $idx -lt $files.Count; $c++) {
                $f = $files[$idx]
                try {
                    $img = [System.Drawing.Image]::FromFile($f.FullName)
                    $x = $c * $cell; $y = $r * ($cell + $labelH)
                    $g.DrawImage($img, $x, $y, $cell, $cell)
                    $img.Dispose()
                } catch {
                    $g.DrawString('LOAD FAIL', $font, $brush, ($c * $cell + 4), ($r * ($cell + $labelH) + 4))
                }
                $g.DrawString("[$idx]", $font, $brush, ($c * $cell + 4), ($r * ($cell + $labelH) + $cell + 2))
                $manifest += [pscustomobject]@{ folder = $fd; index = $idx; file = $f.Name }
                $idx++
            }
        }
        $safe = $fd.Replace('、', '_')
        $bmp.Save((Join-Path $out ("{0}_s{1}.png" -f $safe, $sheet)), [System.Drawing.Imaging.ImageFormat]::Png)
        $g.Dispose(); $bmp.Dispose()
    }
    Write-Output ("{0}: {1} files, {2} sheets" -f $fd, $files.Count, $sheet)
}
$manifest | Export-Csv -LiteralPath (Join-Path $out 'manifest.csv') -NoTypeInformation -Encoding UTF8
Write-Output 'DONE'
