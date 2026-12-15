# 整理标注结果：按分类复制图片 + 生成对照表与索引
# 输出根目录：D:\code\sfhp\标注整理
$ErrorActionPreference = 'Stop'
$base = 'D:\code\sfhp\标注整理'
$roots = @{ material = 'C:\Users\fengkao\Desktop\素材'; aerial = 'D:\code\sfhp\航拍截图' }

$images = Invoke-RestMethod 'http://127.0.0.1:8611/api/images'
$store = Invoke-RestMethod 'http://127.0.0.1:8611/api/annotations'
$annMap = @{}
foreach ($p in $store.annotations.PSObject.Properties) { $annMap[$p.Name] = $p.Value }

function Get-DirName([double]$deg) {
  $names = @('北','东北','东','东南','南','西南','西','西北')
  $i = [int][math]::Round((($deg % 360) + 360) % 360 / 45) % 8
  return $names[$i]
}

New-Item -ItemType Directory -Path $base -Force | Out-Null
$csv = New-Object System.Collections.Generic.List[string]
$csv.Add('分类,文件名,原路径,新路径,状态,拍摄对象,机位X,机位Z,朝向度数,朝向方位,图片用途,拍摄部位,光照,备注')
$mdGroups = @{}
$stat = @{}
$missing = 0
$dups = 0
$doneCount = 0

foreach ($im in $images) {
  $id = $im.id
  $src = $im.source
  $rel = ($id -replace '^material/', '' -replace '^aerial/', '')
  $file = Join-Path $roots[$src] ($rel -replace '/', '\')
  $ann = $annMap[$id]
  $done = ($ann -and $ann.done -eq $true)
  if ($done) {
    $cat = [string]$ann.cat
    if (-not $cat) { if ($src -eq 'aerial') { $cat = '航拍' } else { $cat = '其他' } }
    $status = '已标注'
  } else {
    $cat = '未标记'
    $status = '未标注'
  }
  $destDir = Join-Path $base $cat
  New-Item -ItemType Directory -Path $destDir -Force | Out-Null
  $destName = $im.name
  $dest = Join-Path $destDir $destName
  if (Test-Path -LiteralPath $dest) {
    $destName = $src.Substring(0,3) + '_' + $destName
    $dest = Join-Path $destDir $destName
    $dups++
  }
  if (-not (Test-Path -LiteralPath $file)) { $missing++; Write-Output ("MISSING: " + $file); continue }
  Copy-Item -LiteralPath $file -Destination $dest

  $cam = $ann.cam
  $camX = ''; $camZ = ''; $yaw = ''; $yawDir = ''
  if ($cam -and $null -ne $cam.x) { $camX = $cam.x; $camZ = $cam.z }
  if ($cam -and $null -ne $cam.yaw) { $yaw = $cam.yaw; $yawDir = Get-DirName ([double]$cam.yaw) }

  if (-not $stat.ContainsKey($cat)) { $stat[$cat] = 0 }
  $stat[$cat]++

  $note = ([string]$ann.note) -replace '"', "''" -replace ',', '，'
  $subject = ([string]$ann.subject) -replace ',', '，'
  $csv.Add(("$cat,$($im.name),$file,$dest,$status,$subject,$camX,$camZ,$yaw,$yawDir,$([string]$ann.purpose),$([string]$ann.part),$([string]$ann.light),$note"))

  if ($done) {
    $doneCount++
    if (-not $mdGroups.ContainsKey($cat)) { $mdGroups[$cat] = New-Object System.Collections.Generic.List[string] }
    $line = "- **$($im.name)** ｜ $dest"
    $bits = @()
    if ($subject) { $bits += "对象：$subject" }
    if ($ann.part) { $bits += "部位：$($ann.part)" }
    if ($ann.purpose) { $bits += "用途：$($ann.purpose)" }
    if ($camX -ne '') { $bits += "机位($camX, $camZ)" } else { $bits += '机位未标' }
    if ($yaw -ne '') { $bits += "朝向 $yaw°($yawDir)" }
    if ($ann.pitch) { $bits += $ann.pitch }
    if ($ann.height) { $bits += $ann.height }
    if ($ann.light) { $bits += $ann.light }
    $mdGroups[$cat].Add($line)
    $mdGroups[$cat].Add(('  - ' + ($bits -join ' ｜ ')))
    if ($ann.visible -and $ann.visible.Count -gt 0) {
      $mdGroups[$cat].Add(('  - 画面还可见：' + ($ann.visible -join '、')))
    }
    if ($ann.note) { $mdGroups[$cat].Add(('  - 备注：' + $ann.note)) }
  }
}

[System.IO.File]::WriteAllText((Join-Path $base '标注对照表.csv'), ($csv -join "`n"), (New-Object System.Text.UTF8Encoding($false)))

$md = New-Object System.Collections.Generic.List[string]
$md.Add('# 校园图片标注索引（合浦师范 · three.js 校园模型参考）')
$md.Add('')
$md.Add('> 坐标系为校园平面图米制坐标（与 three.js 场景一致）；朝向 0°=正北，顺时针增大。')
$md.Add('> 文件已按分类存放于本目录各子文件夹；未标注图片统一在 `未标记/`。')
$md.Add('')
foreach ($cat in ($mdGroups.Keys | Sort-Object)) {
  $md.Add("## $cat（$($stat[$cat]) 张）")
  $md.Add('')
  foreach ($l in $mdGroups[$cat]) { $md.Add($l) }
  $md.Add('')
}
$md.Add('---')
$md.Add("已标注 $doneCount 张，未标注 $($stat['未标记']) 张。")
[System.IO.File]::WriteAllText((Join-Path $base '标注索引.md'), ($md -join "`n"), (New-Object System.Text.UTF8Encoding($false)))

Write-Output '--- 各分类数量:'
foreach ($k in ($stat.Keys | Sort-Object)) { Write-Output ("$k = $($stat[$k])") }
Write-Output ("missing=$missing dupRenamed=$dups")
Write-Output ('output: ' + $base)
