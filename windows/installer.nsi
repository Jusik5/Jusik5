; Установщик «Опора» для Windows. Сборка: makensis -DVERSION=1.6.0 -DSRC=dist/win-unpacked installer.nsi
Unicode true
!include "MUI2.nsh"

!define APP "Opora"
!define APPNAME "Опора"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Opora"

Name "${APPNAME}"
OutFile "dist\Opora-Setup-${VERSION}.exe"
InstallDir "$LOCALAPPDATA\Programs\Opora"
InstallDirRegKey HKCU "Software\Opora" "InstallDir"
RequestExecutionLevel user          ; установка без прав администратора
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
!define MUI_HEADERIMAGE_UNBITMAP "installer-header.bmp"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\Opora.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Запустить «Опору»"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Russian"
!insertmacro MUI_LANGUAGE "Ukrainian"

VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=${LANG_RUSSIAN} "ProductName" "Опора"
VIAddVersionKey /LANG=${LANG_RUSSIAN} "FileDescription" "Установка программы «Опора»"
VIAddVersionKey /LANG=${LANG_RUSSIAN} "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=${LANG_RUSSIAN} "CompanyName" "Nephrite Group LTD"
VIAddVersionKey /LANG=${LANG_RUSSIAN} "LegalCopyright" "© Nephrite Group LTD. Бесплатно"

Section "Опора"
  SetOutPath "$INSTDIR"
  ; закрыть запущенную программу, чтобы файлы обновились
  nsExec::Exec 'taskkill /F /IM Opora.exe'
  Sleep 500
  File /r "${SRC}\*.*"
  File "icon.ico"
  WriteUninstaller "$INSTDIR\Uninstall.exe"

  CreateShortcut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\Opora.exe" "" "$INSTDIR\icon.ico" 0
  CreateDirectory "$SMPROGRAMS\${APPNAME}"
  CreateShortcut "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk" "$INSTDIR\Opora.exe" "" "$INSTDIR\icon.ico" 0
  CreateShortcut "$SMPROGRAMS\${APPNAME}\Удалить «Опору».lnk" "$INSTDIR\Uninstall.exe"

  WriteRegStr HKCU "Software\Opora" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "Nephrite Group LTD"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd

; Удаление программы. Записи пользователя (финансы, карточка) хранятся отдельно
; в %APPDATA%\Opora и не удаляются — после переустановки они останутся.
Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM Opora.exe'
  Sleep 500
  Delete "$DESKTOP\${APPNAME}.lnk"
  RMDir /r "$SMPROGRAMS\${APPNAME}"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
  DeleteRegKey HKCU "Software\Opora"
SectionEnd
