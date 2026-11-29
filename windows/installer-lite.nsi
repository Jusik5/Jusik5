; Лёгкий установщик «Опора» (несколько МБ): без встроенного браузера.
; Программа открывается в отдельном окне Microsoft Edge (есть в Windows 10 и 11) или Google Chrome.
; Сборка: makensis -DVERSION=1.6.1 installer-lite.nsi
Unicode true
!include "MUI2.nsh"
!include "WordFunc.nsh"

!define APPNAME "Опора"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\OporaLite"

Name "${APPNAME}"
OutFile "dist\Opora-Setup-Lite-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\OporaLite"
RequestExecutionLevel user
SetCompressor /SOLID lzma
ManifestDPIAware true
BrandingText "Опора — Nephrite Group LTD"

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_WELCOMEFINISHPAGE_BITMAP "installer-side.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "installer-side.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_RIGHT
!define MUI_HEADERIMAGE_BITMAP "installer-header.bmp"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION RunApp
!define MUI_FINISHPAGE_RUN_TEXT "Запустить «Опору»"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"
!insertmacro MUI_LANGUAGE "Ukrainian"

Var Browser   ; путь к msedge.exe или chrome.exe
Var Args      ; параметры запуска окна приложения

; Найти Edge, затем Chrome. Если нет ни одного — ярлык откроет страницу в обычном браузере.
Function FindBrowser
  StrCpy $Browser ""
  ReadRegStr $Browser HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  StrCmp $Browser "" 0 found
  ReadRegStr $Browser HKCU "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe" ""
  StrCmp $Browser "" 0 found
  StrCpy $Browser "$PROGRAMFILES32\Microsoft\Edge\Application\msedge.exe"
  IfFileExists $Browser found
  StrCpy $Browser "$PROGRAMFILES64\Microsoft\Edge\Application\msedge.exe"
  IfFileExists $Browser found
  StrCpy $Browser ""
  ReadRegStr $Browser HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  StrCmp $Browser "" 0 found
  ReadRegStr $Browser HKCU "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" ""
  found:
  ; адрес страницы: file:///C:/.../app/index.html
  ${WordReplace} "$INSTDIR\app\index.html" "\" "/" "+" $0
  ${WordReplace} "$0" " " "%20" "+" $0
  StrCpy $Args '--app="file:///$0" --user-data-dir="$LOCALAPPDATA\Opora\Profile" --no-first-run --no-default-browser-check --window-size=1240,860'
FunctionEnd

Function RunApp
  StrCmp $Browser "" 0 +3
    ExecShell "open" "$INSTDIR\app\index.html"
    Return
  Exec '"$Browser" $Args'
FunctionEnd

Section "Опора"
  SetOutPath "$INSTDIR\app"
  File /r "..\app\*.*"
  SetOutPath "$INSTDIR"
  File "icon.ico"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  Call FindBrowser

  CreateDirectory "$SMPROGRAMS\${APPNAME}"
  StrCmp $Browser "" nobrowser
    CreateShortcut "$DESKTOP\${APPNAME}.lnk" "$Browser" '$Args' "$INSTDIR\icon.ico" 0
    CreateShortcut "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk" "$Browser" '$Args' "$INSTDIR\icon.ico" 0
    Goto shortcuts_done
  nobrowser:
    CreateShortcut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\app\index.html" "" "$INSTDIR\icon.ico" 0
    CreateShortcut "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk" "$INSTDIR\app\index.html" "" "$INSTDIR\icon.ico" 0
  shortcuts_done:
  CreateShortcut "$SMPROGRAMS\${APPNAME}\Удалить «Опору».lnk" "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "Nephrite Group LTD"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd

; Удаление программы. Записи пользователя лежат в %LOCALAPPDATA%\Opora\Profile и не удаляются.
Section "Uninstall"
  Delete "$DESKTOP\${APPNAME}.lnk"
  RMDir /r "$SMPROGRAMS\${APPNAME}"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
SectionEnd
