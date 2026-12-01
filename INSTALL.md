# 安装说明

1. 确认手机支持 arm64-v8a，且运行 Android 8.0 或更高版本。
2. 从 Preview Release 下载 APK 和 SHA256SUMS.txt。在 Windows 可运行 PowerShell 命令 Get-FileHash -Algorithm SHA256 .\TextSnap-1.5.0-Preview-ARM64-Debug.apk，并核对哈希。
3. 在手机上打开 APK。如果系统拦截，在提示页面开启当前浏览器或文件管理器的“允许安装未知应用”权限。安装完成后可关闭该权限。
4. 覆盖安装需要匹配现有签名，并符合系统的版本要求。不同电脑的 Debug 密钥或未来的正式签名都可能与当前 APK 不同。如果遇到签名冲突，先保留旧版和数据，使用应用内加密备份并保管密码，等迁移路径确认后再处理。

备份覆盖文档、缩略图、相关持久化资源和可恢复草稿。临时原图副本、原始 PDF 和分享缓存不在备份范围内。
