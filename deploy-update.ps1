# 一键更新公网 gallery（新增/修改动效卡后运行）
# 用法（PowerShell 7）：
#   pwsh deploy-update.ps1            # 完整更新：重建画廊 + 打包上传 + 覆盖 + 验证
#   pwsh deploy-update.ps1 -SkipBuild # 跳过本地 build.mjs（仅改了 demo/文案，未增删卡时）
# 前置：本地新增卡后需保证 references/cards/*.md、demos/<slug>/、template/cards/*.tsx、
#       gallery/i18n/en/*.md 齐全，build.mjs 会自动把新卡写入 gallery/index.html。
param([switch]$SkipBuild)
$ErrorActionPreference = 'Stop'

$root = 'D:\100project\yj-video-talkcraft'
$key  = 'C:\Users\yangjian\.ssh\id_ed25519_zhixhui'
$host = 'root@124.221.232.146'
$pkg  = Join-Path $root 'vtc-deploy-update.tar.gz'

# 1) 重建画廊索引（新增/删卡后必须；纯改内容可 -SkipBuild）
if (-not $SkipBuild) {
    Write-Host '[1/5] 重建 gallery/index.html ...'
    Push-Location $root
    node gallery/build.mjs
    Pop-Location
}

# 2) 打包 gallery + demos（demos 是画廊 iframe 预览依赖，必须一起传）
Write-Host '[2/5] 打包 gallery + demos ...'
tar.exe -czf $pkg -C $root gallery demos
if ($LASTEXITCODE -ne 0) { throw 'tar 打包失败' }

# 3) 上传
Write-Host '[3/5] 上传到服务器 ...'
scp -i $key -o BatchMode=yes $pkg "${host}:/var/www/"
if ($LASTEXITCODE -ne 0) { throw 'scp 上传失败' }

# 4) 服务器解压覆盖（挂载只读卷，文件即改即生效，无需重启容器）
Write-Host '[4/5] 服务器解压覆盖 ...'
ssh -i $key -o BatchMode=yes $host "tar -xzf /var/www/vtc-deploy-update.tar.gz -C /var/www/video-talkcraft && rm -f /var/www/vtc-deploy-update.tar.gz"
if ($LASTEXITCODE -ne 0) { throw '服务器解压失败' }

# 5) 清理本地包 + 验证
Remove-Item -LiteralPath $pkg -Force
Write-Host '[5/5] 验证公网 ...'
curl.exe -sk -o NUL -w "gallery: HTTP %{http_code}`n" --max-time 12 "https://zhixhui.cn/gallery/index.html"

Write-Host '完成。浏览器强制刷新（Ctrl+F5）即可看到新卡；若 thumb 缺失，新卡缩略图可能为空（不影响预览）。'
