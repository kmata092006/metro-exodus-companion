Target {{installer_target}}
Unicode {{unicode}}
ManifestDPIAware true
; Add in `dpiAwareness` `PerMonitorV2` to manifest for Windows 10 1607+ (note this should not affect lower versions since they should be able to ignore this and pick up `dpiAware` `true` set by `ManifestDPIAware true`)
; Currently undocumented on NSIS's website but is in the Docs folder of source tree, see
; https://github.com/kichik/nsis/blob/5fc0b87b819a9eec006df4967d08e522ddd651c9/Docs/src/attributes.but#L286-L300
; https://github.com/tauri-apps/tauri/pull/10106
ManifestDPIAwareness PerMonitorV2

!if "{{compression}}" == "none"
  SetCompress off
!else
  ; Set the compression algorithm. We default to LZMA.
  SetCompressor /SOLID "{{compression}}"
!endif

; Keep above !include to stay ahead of any plugin command
; see https://github.com/tauri-apps/tauri/pull/15422#discussion_r3289239624
{{#if signed_plugins_path}}
!addplugindir "{{signed_plugins_path}}"
{{else}}
{{#each additional_plugins_paths}}
!addplugindir "{{this}}"
{{/each}}
{{/if}}

!include MUI2.nsh
!include FileFunc.nsh
!include x64.nsh
!include WordFunc.nsh
!include "FileAssociation.nsh"
!include "Win\COM.nsh"
!include "Win\Propkey.nsh"
!include "Win\RestartManager.nsh"
!include "StrFunc.nsh"
${StrCase}
${StrLoc}

; The tauri directory, i.e. the one holding `tauri.conf.json`. Defined here
; rather than with the other defines below because the installer hooks are
; included on the next line and a hook can only use what is already defined,
; and pointing at a file kept next to the config is what a hook needs it for:
;   !define MUI_UNICON "${TAURIDIR}\nsis\uninstall.ico"
{{#if tauri_dir}}
!define TAURIDIR "{{tauri_dir}}"
{{/if}}

{{#if installer_hooks}}
!include "{{installer_hooks}}"
{{/if}}

!define MANUFACTURER "{{manufacturer}}"
!define PRODUCTNAME "{{product_name}}"
!define VERSION "{{version}}"
!define VERSIONWITHBUILD "{{version_with_build}}"
!define HOMEPAGE "{{homepage}}"
!define INSTALLMODE "{{install_mode}}"
!define LICENSE "{{license}}"
!define INSTALLERICON "{{installer_icon}}"
!define SIDEBARIMAGE "{{sidebar_image}}"
!define HEADERIMAGE "{{header_image}}"
!define UNINSTALLERICON "{{uninstaller_icon}}"
!define UNINSTALLERHEADERIMAGE "{{uninstaller_header_image}}"
!define MAINBINARYNAME "{{main_binary_name}}"
!define MAINBINARYSRCPATH "{{main_binary_path}}"
!define BUNDLEID "{{bundle_id}}"
!define COPYRIGHT "{{copyright}}"
!define OUTFILE "{{out_file}}"
!define ARCH "{{arch}}"
!define ALLOWDOWNGRADES "{{allow_downgrades}}"
!define DISPLAYLANGUAGESELECTOR "{{display_language_selector}}"
!define INSTALLWEBVIEW2MODE "{{install_webview2_mode}}"
!define WEBVIEW2INSTALLERARGS "{{webview2_installer_args}}"
!define WEBVIEW2BOOTSTRAPPERPATH "{{webview2_bootstrapper_path}}"
!define WEBVIEW2INSTALLERPATH "{{webview2_installer_path}}"
!define MINIMUMWEBVIEW2VERSION "{{minimum_webview2_version}}"
!define WINDOWSUNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall"
!define UNINSTKEY "${WINDOWSUNINSTKEY}\${PRODUCTNAME}"
!define MANUKEY "Software\${MANUFACTURER}"
!define MANUPRODUCTKEY "${MANUKEY}\${PRODUCTNAME}"
!define UNINSTALLERSIGNCOMMAND "{{uninstaller_sign_cmd}}"
!define ESTIMATEDSIZE "{{estimated_size}}"
!define STARTMENUFOLDER "{{start_menu_folder}}"

; Reserve square bitmap selector assets for fast extraction under solid LZMA
ReserveFile "${TAURIDIR}\nsis\check-checked.bmp"
ReserveFile "${TAURIDIR}\nsis\check-unchecked.bmp"

# additional plugins
;
; Keep above the includes below, they use plugin commands
!addplugindir "${ADDITIONALPLUGINSPATH}"

; Command line arguments without the executable path
Var InstallerArgs

; Command line flags, set to 1 when the flag was passed to the installer
Var PassiveMode    ; /P
Var UpdateMode     ; /UPDATE
Var NoShortcutMode ; /NS

; Start menu folder picked in the start menu page,
; also used by the uninstaller to find the shortcut to delete
Var AppStartMenuFolder

; Uninstall registry key of a previous WiX installation,
; empty when we are not migrating away from WiX
Var WixUninstallKey

; Install directory of a previous installation, read from the registry
Var PreviousInstallDir

; Main binary name of a previous installation, read from the registry.
; We used to use the product name as main binary name,
; so this is not necessarily `${MAINBINARYNAME}.exe`
Var OldMainBinaryName

; Install directory passed with `/D=`, empty if there is none.
; Kept because `MULTIUSER_INIT` overwrites $INSTDIR when install mode is `both`
Var CmdLineInstallDir

; Version of a previous installation, empty if there is none
Var ExistingVersion

; How ${VERSION} compares to the version of a previous installation,
; 0 if equal, 1 if we are upgrading and -1 if we are downgrading
Var VersionCompareResult

; Macros and variables only, with no instructions and no dependency on installer
; state, so that they stay safe to include from anywhere in a template
!include "console.nsh"
!include "context.nsh"
!include "dpi.nsh"
!include "process.nsh"
!include "shell.nsh"

; Functions built on top of the macros above
!include "shortcuts.nsh"

Name "${PRODUCTNAME}"
BrandingText /TRIMLEFT "Aurora Field Dossier v${VERSION}"
OutFile "${OUTFILE}"

; We don't actually use this value as default install path,
; it's just for nsis to append the product name folder in the directory selector
; https://nsis.sourceforge.io/Reference/InstallDir
!define PLACEHOLDER_INSTALL_DIR "placeholder\${PRODUCTNAME}"
InstallDir "${PLACEHOLDER_INSTALL_DIR}"

VIProductVersion "${VERSIONWITHBUILD}"
VIAddVersionKey "ProductName" "${PRODUCTNAME}"
VIAddVersionKey "FileDescription" "${PRODUCTNAME}"
VIAddVersionKey "LegalCopyright" "${COPYRIGHT}"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"

; Uninstaller signing command
!if "${UNINSTALLERSIGNCOMMAND}" != ""
  !uninstfinalize '${UNINSTALLERSIGNCOMMAND}'
!endif

; Handle install mode, `perUser`, `perMachine` or `both`
!if "${INSTALLMODE}" == "perMachine"
  RequestExecutionLevel admin
!endif

!if "${INSTALLMODE}" == "currentUser"
  RequestExecutionLevel user
!endif

!if "${INSTALLMODE}" == "both"
  !define MULTIUSER_MUI
  !define MULTIUSER_INSTALLMODE_INSTDIR "${PRODUCTNAME}"
  !define MULTIUSER_INSTALLMODE_COMMANDLINE
  !if "${ARCH}" == "x64"
    !define MULTIUSER_USE_PROGRAMFILES64
  !else if "${ARCH}" == "arm64"
    !define MULTIUSER_USE_PROGRAMFILES64
  !endif
  !define MULTIUSER_INSTALLMODE_DEFAULT_REGISTRY_KEY "${UNINSTKEY}"
  !define MULTIUSER_INSTALLMODE_DEFAULT_REGISTRY_VALUENAME "CurrentUser"
  !define MULTIUSER_INSTALLMODEPAGE_SHOWUSERNAME
  !define MULTIUSER_INSTALLMODE_FUNCTION SetMultiUserInstallLocation
  !define MULTIUSER_EXECUTIONLEVEL Highest
  !include MultiUser.nsh
!endif

; Installer icon, unless an installer hook already defined one
!if "${INSTALLERICON}" != ""
  !ifndef MUI_ICON
    !define MUI_ICON "${INSTALLERICON}"
  !endif
!endif

; Installer sidebar image
!if "${SIDEBARIMAGE}" != ""
  !define MUI_WELCOMEFINISHPAGE_BITMAP "${SIDEBARIMAGE}"
  !define MUI_WELCOMEFINISHPAGE_BITMAP_STRETCH AspectFitHeight
  !define MUI_UNWELCOMEFINISHPAGE_BITMAP "${SIDEBARIMAGE}"
  !define MUI_UNWELCOMEFINISHPAGE_BITMAP_STRETCH AspectFitHeight
!endif

; Enable header images for installer and uninstaller pages when either image is configured.
!if "${HEADERIMAGE}" != ""
  !define MUI_HEADERIMAGE
  !define MUI_HEADERIMAGE_RIGHT
!else if "${UNINSTALLERHEADERIMAGE}" != ""
  !define MUI_HEADERIMAGE
  !define MUI_HEADERIMAGE_RIGHT
!endif

; Installer header image
!if "${HEADERIMAGE}" != ""
  !define MUI_HEADERIMAGE_BITMAP "${HEADERIMAGE}"
!endif

; Uninstaller header image (fall back to installer header image when unset)
!if "${UNINSTALLERHEADERIMAGE}" != ""
  !define MUI_HEADERIMAGE_UNBITMAP "${UNINSTALLERHEADERIMAGE}"
!else if "${HEADERIMAGE}" != ""
  !define MUI_HEADERIMAGE_UNBITMAP "${HEADERIMAGE}"
!endif

; Uninstaller icon, unless an installer hook already defined one (fall back to installer icon)
!if "${UNINSTALLERICON}" != ""
  !ifndef MUI_UNICON
    !define MUI_UNICON "${UNINSTALLERICON}"
  !endif
!else if "${INSTALLERICON}" != ""
  !ifndef MUI_UNICON
    !define MUI_UNICON "${INSTALLERICON}"
  !endif
!endif

; Dark Charcoal & Nixie-Amber theme defines (MUI2 expects bare 6-digit hex without 0x)
!define MUI_BGCOLOR "0C0D0F"
!define MUI_TEXTCOLOR "E6EDF3"
!define MUI_INSTFILESPAGE_COLORS "E6EDF3 141619"
!define MUI_CUSTOMFUNCTION_GUIINIT DarkOnGUIInit
!define MUI_CUSTOMFUNCTION_UNGUIINIT un.DarkOnGUIInit

; Define registry key to store installer language
!define MUI_LANGDLL_REGISTRY_ROOT "HKCU"
!define MUI_LANGDLL_REGISTRY_KEY "${MANUPRODUCTKEY}"
!define MUI_LANGDLL_REGISTRY_VALUENAME "Installer Language"

; Installer pages, must be ordered as they appear
; 1. Welcome Page
!define MUI_PAGE_CUSTOMFUNCTION_PRE SkipIfPassive
!define MUI_PAGE_CUSTOMFUNCTION_SHOW DarkShowWelcome
!insertmacro MUI_PAGE_WELCOME

; 2. License Page (if defined)
!if "${LICENSE}" != ""
  !define MUI_PAGE_CUSTOMFUNCTION_PRE SkipIfPassive
  !define MUI_PAGE_CUSTOMFUNCTION_SHOW DarkShowInnerPage
  !insertmacro MUI_PAGE_LICENSE "${LICENSE}"
!endif

!define /ifndef SS_NOTIFY 0x00000100

; 3. Install mode (if it is set to `both`) — custom dark page with clickable
;    square bitmap selectors so label text stays crisp #E6EDF3 and dark styling
;    re-applies cleanly on every visit and < Back navigation.
!if "${INSTALLMODE}" == "both"
  Var InstallModeDialog
  Var InstallModeLabel
  Var InstallModeOpt1Icon
  Var InstallModeOpt1Label
  Var InstallModeOpt2Icon
  Var InstallModeOpt2Label
  Var InstallModeBmp1Handle
  Var InstallModeBmp2Handle
  Var InstallModeChoice
  Var InstallModeOpt2Text

  Function DarkInstallModeFreeBitmaps
    ${If} $InstallModeBmp1Handle <> 0
      ${NSD_FreeImage} $InstallModeBmp1Handle
      StrCpy $InstallModeBmp1Handle 0
    ${EndIf}
    ${If} $InstallModeBmp2Handle <> 0
      ${NSD_FreeImage} $InstallModeBmp2Handle
      StrCpy $InstallModeBmp2Handle 0
    ${EndIf}
  FunctionEnd

  Function DarkInstallModeRefreshBitmaps
    Call DarkInstallModeFreeBitmaps
    ${If} $InstallModeChoice <> 2
      ${NSD_SetStretchedImage} $InstallModeOpt1Icon "$PLUGINSDIR\check-checked.bmp" $InstallModeBmp1Handle
      ${NSD_SetStretchedImage} $InstallModeOpt2Icon "$PLUGINSDIR\check-unchecked.bmp" $InstallModeBmp2Handle
    ${Else}
      ${NSD_SetStretchedImage} $InstallModeOpt1Icon "$PLUGINSDIR\check-unchecked.bmp" $InstallModeBmp1Handle
      ${NSD_SetStretchedImage} $InstallModeOpt2Icon "$PLUGINSDIR\check-checked.bmp" $InstallModeBmp2Handle
    ${EndIf}
  FunctionEnd

  Function DarkInstallModeSelectAll
    StrCpy $InstallModeChoice 1
    Call DarkInstallModeRefreshBitmaps
  FunctionEnd

  Function DarkInstallModeSelectCurrent
    StrCpy $InstallModeChoice 2
    Call DarkInstallModeRefreshBitmaps
  FunctionEnd

  Function DarkInstallModeCreate
    ${If} $PassiveMode = 1
      Abort
    ${EndIf}
    ${If} $MultiUser.Privileges != "Admin"
    ${AndIf} $MultiUser.Privileges != "Power"
      Abort
    ${EndIf}

    !insertmacro MUI_HEADER_TEXT "Choose Users" "Choose for which users to install ${PRODUCTNAME}."

    ${If} $MultiUser.InstallMode == "CurrentUser"
      StrCpy $InstallModeChoice 2
    ${Else}
      StrCpy $InstallModeChoice 1
    ${EndIf}

    Push $0
    Push $1
    System::Call 'advapi32::GetUserNameW(w .r0, *i 256) i .r1'
    ${If} $1 != 0
    ${AndIf} $0 != ""
      StrCpy $InstallModeOpt2Text "Install just for me ($0)"
    ${Else}
      StrCpy $InstallModeOpt2Text "Install just for me"
    ${EndIf}
    Pop $1
    Pop $0

    nsDialogs::Create 1018
    Pop $InstallModeDialog
    ${IfThen} $(^RTL) = 1 ${|} nsDialogs::SetRTL $(^RTL) ${|}
    SetCtlColors $InstallModeDialog 0xE6EDF3 0x0C0D0F

    ${NSD_CreateLabel} 0 0 100% 28u "Select whether you want to install ${PRODUCTNAME} for yourself only or for all users of this computer. Click Next to continue."
    Pop $InstallModeLabel
    SetCtlColors $InstallModeLabel 0xE6EDF3 0x0C0D0F

    ${NSD_CreateBitmap} 18u 46u 11u 10u ""
    Pop $InstallModeOpt1Icon
    ${NSD_AddStyle} $InstallModeOpt1Icon ${SS_NOTIFY}
    ${NSD_OnClick} $InstallModeOpt1Icon DarkInstallModeSelectAll

    ${NSD_CreateLabel} 34u 46u -18u 14u "Install for anyone using this computer"
    Pop $InstallModeOpt1Label
    ${NSD_AddStyle} $InstallModeOpt1Label ${SS_NOTIFY}
    SetCtlColors $InstallModeOpt1Label 0xE6EDF3 0x0C0D0F
    ${NSD_OnClick} $InstallModeOpt1Label DarkInstallModeSelectAll

    ${NSD_CreateBitmap} 18u 68u 11u 10u ""
    Pop $InstallModeOpt2Icon
    ${NSD_AddStyle} $InstallModeOpt2Icon ${SS_NOTIFY}
    ${NSD_OnClick} $InstallModeOpt2Icon DarkInstallModeSelectCurrent

    ${NSD_CreateLabel} 34u 68u -18u 14u $InstallModeOpt2Text
    Pop $InstallModeOpt2Label
    ${NSD_AddStyle} $InstallModeOpt2Label ${SS_NOTIFY}
    SetCtlColors $InstallModeOpt2Label 0xE6EDF3 0x0C0D0F
    ${NSD_OnClick} $InstallModeOpt2Label DarkInstallModeSelectCurrent

    Call DarkInstallModeRefreshBitmaps
    nsDialogs::Show
  FunctionEnd

  Function DarkInstallModeLeave
    Call DarkInstallModeFreeBitmaps
    ${If} $InstallModeChoice = 1
      Call MultiUser.InstallMode.AllUsers
    ${Else}
      Call MultiUser.InstallMode.CurrentUser
    ${EndIf}
  FunctionEnd

  Page custom DarkInstallModeCreate DarkInstallModeLeave
!endif

; 4. Custom page to ask user if he wants to reinstall/uninstall
;    only if a previous installation was detected (inlined for full dark theme
;    + clickable square bitmap selectors while keeping 100% original logic)

Var ReinstallPageCheck
Var ReinstallMessage
Var ReinstallFirstOptionText
Var ReinstallSecondOptionText
Var ChooseHowToInstallText
Var ReinstallDialog
Var ReinstallLabel
Var ReinstallOption1Icon
Var ReinstallOption1Label
Var ReinstallOption2Icon
Var ReinstallOption2Label
Var ReinstallBmp1Handle
Var ReinstallBmp2Handle
Var ReinstallOption2Disabled
Var ReinstallSelection
Var WixSearchIndex
Var WixSearchKey
Var WixDisplayName
Var WixPublisher
Var WixUninstallString
Var WixMsiexecOffset
Var WixSearchResult
Var ExistingUninstallKeyValue
Var ExistingUninstallString
Var ExistingVersionKind
Var UninstallCommand
Var UninstallExitCode

Function FindWixInstall
  StrCpy $WixSearchResult ""
  StrCpy $WixSearchIndex 0
  wix_loop:
    EnumRegKey $WixSearchKey HKLM "${WINDOWSUNINSTKEY}" $WixSearchIndex
    StrCmp $WixSearchKey "" wix_loop_done ; Exit loop if there is no more keys to loop on
    IntOp $WixSearchIndex $WixSearchIndex + 1
    ReadRegStr $WixDisplayName HKLM "${WINDOWSUNINSTKEY}\$WixSearchKey" "DisplayName"
    ReadRegStr $WixPublisher HKLM "${WINDOWSUNINSTKEY}\$WixSearchKey" "Publisher"
    StrCmp "$WixDisplayName$WixPublisher" "${PRODUCTNAME}${MANUFACTURER}" 0 wix_loop
    ; Only installations that are uninstalled through `msiexec` were installed by WiX
    ReadRegStr $WixUninstallString HKLM "${WINDOWSUNINSTKEY}\$WixSearchKey" "UninstallString"
    ${StrCase} $WixUninstallString $WixUninstallString "L"
    ${StrLoc} $WixMsiexecOffset $WixUninstallString "msiexec" ">"
    StrCmp $WixMsiexecOffset 0 0 wix_loop_done
    StrCpy $WixSearchResult "${WINDOWSUNINSTKEY}\$WixSearchKey"
  wix_loop_done:
FunctionEnd

Function PageReinstallFreeBitmaps
  ${If} $ReinstallBmp1Handle <> 0
    ${NSD_FreeImage} $ReinstallBmp1Handle
    StrCpy $ReinstallBmp1Handle 0
  ${EndIf}
  ${If} $ReinstallBmp2Handle <> 0
    ${NSD_FreeImage} $ReinstallBmp2Handle
    StrCpy $ReinstallBmp2Handle 0
  ${EndIf}
FunctionEnd

Function PageReinstallRefreshBitmaps
  Call PageReinstallFreeBitmaps
  ${If} $ReinstallPageCheck <> 2
    ${NSD_SetStretchedImage} $ReinstallOption1Icon "$PLUGINSDIR\check-checked.bmp" $ReinstallBmp1Handle
    ${NSD_SetStretchedImage} $ReinstallOption2Icon "$PLUGINSDIR\check-unchecked.bmp" $ReinstallBmp2Handle
  ${Else}
    ${NSD_SetStretchedImage} $ReinstallOption1Icon "$PLUGINSDIR\check-unchecked.bmp" $ReinstallBmp1Handle
    ${NSD_SetStretchedImage} $ReinstallOption2Icon "$PLUGINSDIR\check-checked.bmp" $ReinstallBmp2Handle
  ${EndIf}
FunctionEnd

Function PageReinstallSelectFirst
  StrCpy $ReinstallPageCheck 1
  Call PageReinstallRefreshBitmaps
FunctionEnd

Function PageReinstallSelectSecond
  ${If} $ReinstallOption2Disabled = 1
    Return
  ${EndIf}
  StrCpy $ReinstallPageCheck 2
  Call PageReinstallRefreshBitmaps
FunctionEnd

Function PageReinstall
  ; Uninstall previous WiX installation if exists
  Call FindWixInstall
  ${If} $WixSearchResult != ""
    StrCpy $WixUninstallKey "$WixSearchResult"
    Goto compare_version
  ${EndIf}

  ; Check if there is an existing installation, if not, abort the reinstall page
  ReadRegStr $ExistingUninstallKeyValue SHCTX "${UNINSTKEY}" ""
  ReadRegStr $ExistingUninstallString SHCTX "${UNINSTKEY}" "UninstallString"
  ${IfThen} "$ExistingUninstallKeyValue$ExistingUninstallString" == "" ${|} Abort ${|}

  ; Compare this installer version with the existing installation
  ; and modify the messages presented to the user accordingly
  compare_version:
  StrCpy $ExistingVersionKind "$(older)"
  ${If} $WixUninstallKey != ""
    ReadRegStr $ExistingVersion HKLM "$WixUninstallKey" "DisplayVersion"
  ${Else}
    ReadRegStr $ExistingVersion SHCTX "${UNINSTKEY}" "DisplayVersion"
  ${EndIf}
  ${IfThen} $ExistingVersion == "" ${|} StrCpy $ExistingVersionKind "$(unknown)" ${|}
  ; TODO(v3): only kept for custom language files that interpolate `$R4`
  StrCpy $R4 "$ExistingVersionKind"

  nsis_tauri_utils::SemverCompare "${VERSION}" $ExistingVersion
  Pop $VersionCompareResult

  ; Read the install choice header through `$ChooseHowToInstallText` so a custom language
  ; file that only defines the misspelled `choowHowToInstall` still shows its own text
  ; TODO(v3): remove the `choowHowToInstall` fallback
  StrCpy $ChooseHowToInstallText "$(chooseHowToInstall)"
  ${IfThen} $ChooseHowToInstallText == "" ${|} StrCpy $ChooseHowToInstallText "$(choowHowToInstall)" ${|}

  ; Reinstalling the same version
  ${If} $VersionCompareResult = 0
    StrCpy $ReinstallMessage "$(alreadyInstalledLong)"
    StrCpy $ReinstallFirstOptionText "$(addOrReinstall)"
    StrCpy $ReinstallSecondOptionText "$(uninstallApp)"
    !insertmacro MUI_HEADER_TEXT "$(alreadyInstalled)" "$(chooseMaintenanceOption)"
  ; Upgrading
  ${ElseIf} $VersionCompareResult = 1
    StrCpy $ReinstallMessage "$(olderOrUnknownVersionInstalled)"
    StrCpy $ReinstallFirstOptionText "$(uninstallBeforeInstalling)"
    StrCpy $ReinstallSecondOptionText "$(dontUninstall)"
    !insertmacro MUI_HEADER_TEXT "$(alreadyInstalled)" "$ChooseHowToInstallText"
  ; Downgrading
  ${ElseIf} $VersionCompareResult = -1
    StrCpy $ReinstallMessage "$(newerVersionInstalled)"
    StrCpy $ReinstallFirstOptionText "$(uninstallBeforeInstalling)"
    !if "${ALLOWDOWNGRADES}" == "true"
      StrCpy $ReinstallSecondOptionText "$(dontUninstall)"
    !else
      StrCpy $ReinstallSecondOptionText "$(dontUninstallDowngrade)"
    !endif
    !insertmacro MUI_HEADER_TEXT "$(alreadyInstalled)" "$ChooseHowToInstallText"
  ${Else}
    Abort
  ${EndIf}

  ; Skip showing the page if passive
  ${If} $PassiveMode = 1
    StrCpy $ReinstallPageCheck 1
    Call PageLeaveReinstall
  ${Else}
    StrCpy $ReinstallOption2Disabled 0
    ${If} $ReinstallPageCheck <> 2
      StrCpy $ReinstallPageCheck 1
    ${EndIf}

    nsDialogs::Create 1018
    Pop $ReinstallDialog
    ${IfThen} $(^RTL) = 1 ${|} nsDialogs::SetRTL $(^RTL) ${|}
    SetCtlColors $ReinstallDialog 0xE6EDF3 0x0C0D0F

    ${NSD_CreateLabel} 0 0 100% 28u $ReinstallMessage
    Pop $ReinstallLabel
    SetCtlColors $ReinstallLabel 0xE6EDF3 0x0C0D0F

    ${NSD_CreateBitmap} 18u 46u 11u 10u ""
    Pop $ReinstallOption1Icon
    ${NSD_AddStyle} $ReinstallOption1Icon ${SS_NOTIFY}
    ${NSD_OnClick} $ReinstallOption1Icon PageReinstallSelectFirst

    ${NSD_CreateLabel} 34u 46u -18u 14u $ReinstallFirstOptionText
    Pop $ReinstallOption1Label
    ${NSD_AddStyle} $ReinstallOption1Label ${SS_NOTIFY}
    SetCtlColors $ReinstallOption1Label 0xE6EDF3 0x0C0D0F
    ${NSD_OnClick} $ReinstallOption1Label PageReinstallSelectFirst

    ${NSD_CreateBitmap} 18u 68u 11u 10u ""
    Pop $ReinstallOption2Icon
    ${NSD_AddStyle} $ReinstallOption2Icon ${SS_NOTIFY}
    ${NSD_OnClick} $ReinstallOption2Icon PageReinstallSelectSecond

    ${NSD_CreateLabel} 34u 68u -18u 14u $ReinstallSecondOptionText
    Pop $ReinstallOption2Label
    ${NSD_AddStyle} $ReinstallOption2Label ${SS_NOTIFY}
    SetCtlColors $ReinstallOption2Label 0xE6EDF3 0x0C0D0F
    ${NSD_OnClick} $ReinstallOption2Label PageReinstallSelectSecond

    ; Disable option 2 if downgrading and downgrades are disabled
    !if "${ALLOWDOWNGRADES}" == "false"
      ${If} $VersionCompareResult = -1
        StrCpy $ReinstallOption2Disabled 1
        StrCpy $ReinstallPageCheck 1
        EnableWindow $ReinstallOption2Icon 0
        EnableWindow $ReinstallOption2Label 0
        SetCtlColors $ReinstallOption2Label 0x5A6270 0x0C0D0F
      ${EndIf}
    !endif

    Call PageReinstallRefreshBitmaps
    nsDialogs::Show
  ${EndIf}
FunctionEnd

Function PageLeaveReinstall
  ${If} $ReinstallPageCheck <> 2
    StrCpy $ReinstallSelection 1
  ${Else}
    StrCpy $ReinstallSelection 0
  ${EndIf}

  Call PageReinstallFreeBitmaps

  ; If migrating from WiX, always uninstall
  ${If} $WixUninstallKey != ""
    Goto reinst_uninstall
  ${EndIf}

  ; In update mode, always proceeds without uninstalling
  ${If} $UpdateMode = 1
    Goto reinst_done
  ${EndIf}

  ${If} $VersionCompareResult = 0  ; Same version, proceed
    ${If} $ReinstallSelection = 1  ; User chose to add/reinstall
      Goto reinst_done
    ${Else}                        ; User chose to uninstall
      Goto reinst_uninstall
    ${EndIf}
  ${ElseIf} $VersionCompareResult = 1 ; Upgrading
    ${If} $ReinstallSelection = 1  ; User chose to uninstall
      Goto reinst_uninstall
    ${Else}
      Goto reinst_done             ; User chose NOT to uninstall
    ${EndIf}
  ${ElseIf} $VersionCompareResult = -1 ; Downgrading
    ${If} $ReinstallSelection = 1  ; User chose to uninstall
      Goto reinst_uninstall
    ${Else}
      Goto reinst_done             ; User chose NOT to uninstall
    ${EndIf}
  ${EndIf}

  reinst_uninstall:
    HideWindow
    ClearErrors

    ${If} $WixUninstallKey != ""
      ReadRegStr $UninstallCommand HKLM "$WixUninstallKey" "UninstallString"
      ExecWait '$UninstallCommand' $UninstallExitCode
    ${Else}
      Call GetPreviousInstallLocation
      ReadRegStr $UninstallCommand SHCTX "${UNINSTKEY}" "UninstallString"
      ${IfThen} $UpdateMode = 1 ${|} StrCpy $UninstallCommand "$UninstallCommand /UPDATE" ${|} ; append /UPDATE
      ${IfThen} $PassiveMode = 1 ${|} StrCpy $UninstallCommand "$UninstallCommand /P" ${|} ; append /P
      StrCpy $UninstallCommand "$UninstallCommand _?=$PreviousInstallDir" ; append uninstall directory
      ExecWait '$UninstallCommand' $UninstallExitCode
    ${EndIf}

    BringToFront

    ${IfThen} ${Errors} ${|} StrCpy $UninstallExitCode 2 ${|} ; ExecWait failed, set fake exit code

    ${If} $UninstallExitCode <> 0
    ${OrIf} ${FileExists} "$INSTDIR\${MAINBINARYNAME}.exe"
      ; User cancelled wix uninstaller? return to select un/reinstall page
      ${If} $WixUninstallKey != ""
      ${AndIf} $UninstallExitCode = 1602
        Abort
      ${EndIf}

      ; User cancelled NSIS uninstaller? return to select un/reinstall page
      ${If} $UninstallExitCode = 1
        Abort
      ${EndIf}

      ; Other errors? show generic error message and return to select un/reinstall page
      MessageBox MB_ICONEXCLAMATION "$(unableToUninstall)"
      Abort
    ${EndIf}

    ; The NSIS uninstaller was run in place (`_?=`), so it cannot delete itself
    ; and the install directory, clean them up here once the uninstall succeeded
    ${If} $WixUninstallKey == ""
    ${AndIf} $PreviousInstallDir != ""
      Delete "$PreviousInstallDir\uninstall.exe"
      RMDir "$PreviousInstallDir"
    ${EndIf}
  reinst_done:
FunctionEnd

Page custom PageReinstall PageLeaveReinstall

; 5. Choose install directory page
!define MUI_PAGE_CUSTOMFUNCTION_PRE SkipIfPassive
!define MUI_PAGE_CUSTOMFUNCTION_SHOW DarkShowInnerPage
!insertmacro MUI_PAGE_DIRECTORY

; 6. Start menu shortcut page
!if "${STARTMENUFOLDER}" != ""
  !define MUI_PAGE_CUSTOMFUNCTION_PRE SkipIfPassive
  !define MUI_STARTMENUPAGE_DEFAULTFOLDER "${STARTMENUFOLDER}"
!else
  !define MUI_PAGE_CUSTOMFUNCTION_PRE Skip
!endif
!define MUI_PAGE_CUSTOMFUNCTION_SHOW DarkShowInnerPage
!insertmacro MUI_PAGE_STARTMENU Application $AppStartMenuFolder

; 7. Installation page
!define MUI_PAGE_CUSTOMFUNCTION_SHOW DarkShowInnerPage
!insertmacro MUI_PAGE_INSTFILES

; 8. Finish page
;
; Don't auto jump to finish page after installation page,
; because the installation page has useful info that can be used debug any issues with the installer.
!define MUI_FINISHPAGE_NOAUTOCLOSE
; Use show readme button in the finish page as a button create a desktop shortcut
!define MUI_FINISHPAGE_SHOWREADME
!define MUI_FINISHPAGE_SHOWREADME_TEXT "$(createDesktop)"
!define MUI_FINISHPAGE_SHOWREADME_FUNCTION CreateOrUpdateDesktopShortcut
; Show run app after installation.
!define MUI_FINISHPAGE_RUN
!define MUI_FINISHPAGE_RUN_FUNCTION RunMainBinary
!define MUI_PAGE_CUSTOMFUNCTION_PRE SkipIfPassive
!define MUI_PAGE_CUSTOMFUNCTION_SHOW DarkShowFinish
; Allow hooks to `!undef` or redefine the finish page defines above
!ifmacrodef NSIS_HOOK_PREFINISHPAGE
  !insertmacro NSIS_HOOK_PREFINISHPAGE
!endif
!insertmacro MUI_PAGE_FINISH

Function RunMainBinary
  nsis_tauri_utils::RunAsUser "$INSTDIR\${MAINBINARYNAME}.exe" ""
FunctionEnd

; Uninstaller Pages
; 1. Confirm uninstall page
!include "pages\uninstall-confirm.nsh"
!define MUI_PAGE_CUSTOMFUNCTION_SHOW un.DarkShowConfirm
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE un.ConfirmLeave
!define MUI_PAGE_CUSTOMFUNCTION_PRE un.SkipIfPassive
!insertmacro MUI_UNPAGE_CONFIRM

; 2. Uninstalling Page
!define MUI_PAGE_CUSTOMFUNCTION_SHOW un.DarkShowInnerPage
!insertmacro MUI_UNPAGE_INSTFILES

;Languages
; PageReinstall reads the misspelled `choowHowToInstall` as a fallback, and makensis warns
; about a language string that is read but never set, so default it to an empty string for
; every language. This runs before the language files are included, so a custom language
; file that only defines the old spelling overrides the default and the fallback shows its
; text. `0` as the language id means the language inserted right above.
; TODO: remove the `choowHowToInstall` fallback in a future major version
{{#each languages}}
!insertmacro MUI_LANGUAGE "{{this}}"
LangString choowHowToInstall 0 ""
{{/each}}
!insertmacro MUI_RESERVEFILE_LANGDLL
{{#each language_files}}
  !include "{{this}}"
{{/each}}

Function .onInit
  InitPluginsDir
  File "/oname=$PLUGINSDIR\check-checked.bmp" "${TAURIDIR}\nsis\check-checked.bmp"
  File "/oname=$PLUGINSDIR\check-unchecked.bmp" "${TAURIDIR}\nsis\check-unchecked.bmp"

  ${GetParameters} $InstallerArgs
  ${GetOptions} $InstallerArgs "/P" $PassiveMode
  ${IfNot} ${Errors}
    StrCpy $PassiveMode 1
  ${EndIf}

  ${GetOptions} $InstallerArgs "/NS" $NoShortcutMode
  ${IfNot} ${Errors}
    StrCpy $NoShortcutMode 1
  ${EndIf}

  ${GetOptions} $InstallerArgs "/UPDATE" $UpdateMode
  ${IfNot} ${Errors}
    StrCpy $UpdateMode 1
  ${EndIf}

  !if "${DISPLAYLANGUAGESELECTOR}" == "true"
    !insertmacro MUI_LANGDLL_DISPLAY
  !endif

  !insertmacro SetContext

  ${If} $INSTDIR != "${PLACEHOLDER_INSTALL_DIR}"
    ; Remember the install dir passed with `/D=`,
    ; `MULTIUSER_INIT` overwrites $INSTDIR when install mode is `both`
    StrCpy $CmdLineInstallDir $INSTDIR
  ${Else}
    ; Set default install location
    !if "${INSTALLMODE}" == "perMachine"
      ${If} ${RunningX64}
        !if "${ARCH}" == "x64"
          StrCpy $INSTDIR "$PROGRAMFILES64\${PRODUCTNAME}"
        !else if "${ARCH}" == "arm64"
          StrCpy $INSTDIR "$PROGRAMFILES64\${PRODUCTNAME}"
        !else
          StrCpy $INSTDIR "$PROGRAMFILES32\${PRODUCTNAME}"
        !endif
      ${Else}
        StrCpy $INSTDIR "$PROGRAMFILES\${PRODUCTNAME}"
      ${EndIf}
    !else if "${INSTALLMODE}" == "currentUser"
      StrCpy $INSTDIR "$LOCALAPPDATA\${PRODUCTNAME}"
    !endif

    Call RestorePreviousInstallLocation
  ${EndIf}


  !if "${INSTALLMODE}" == "both"
    !insertmacro MULTIUSER_INIT
  !endif

  ; Abort downgrades if they are disabled, in the modes that skip the reinstall page choice:
  ; silent, passive and update
  !if "${ALLOWDOWNGRADES}" == "false"
  ${If} ${Silent}
  ${OrIf} $PassiveMode = 1
  ${OrIf} $UpdateMode = 1
    ; Compare with the same installation the reinstall page would: a WiX one first
    Call FindWixInstall
    ${If} $WixSearchResult != ""
      ReadRegStr $ExistingVersion HKLM "$WixSearchResult" "DisplayVersion"
    ${Else}
      ReadRegStr $ExistingVersion SHCTX "${UNINSTKEY}" "DisplayVersion"
    ${EndIf}
    nsis_tauri_utils::SemverCompare "${VERSION}" $ExistingVersion
    Pop $VersionCompareResult
    ; If downgrading
    ${If} $VersionCompareResult = -1
      ${If} ${Silent}
        !insertmacro WriteErrorToConsole "$(silentDowngrades)"
      ${Else}
        MessageBox MB_ICONSTOP "$(silentDowngrades)"
      ${EndIf}
      Abort
    ${EndIf}
  ${EndIf}
  !endif
FunctionEnd

; Sections run in the order they are declared,
; so this has to stay above `Section Install`
!include "webview2.nsh"

; Size of the installation in KB and the amount of files and directories
; it contains, only the size is used but `${GetSize}` needs all three
Var InstalledSize
Var InstalledFileCount
Var InstalledDirCount

Section Install
  SetOutPath $INSTDIR

  !ifmacrodef NSIS_HOOK_PREINSTALL
    !insertmacro NSIS_HOOK_PREINSTALL
  !endif

  !insertmacro CheckIfAppIsRunning "$INSTDIR\${MAINBINARYNAME}.exe" "${PRODUCTNAME}"

  ; Copy main executable
  File "${MAINBINARYSRCPATH}"

  ; Copy resources
  {{#each resources_dirs}}
    CreateDirectory "$INSTDIR\\{{this}}"
  {{/each}}
  {{#each resources}}
    File /a "/oname={{this.[1]}}" "{{no-escape @key}}"
  {{/each}}

  ; Copy external binaries
  {{#each binaries}}
    File /a "/oname={{this}}" "{{no-escape @key}}"
  {{/each}}

  ; Create file associations
  {{#each file_associations as |association| ~}}
    {{#each association.ext as |ext| ~}}
      {{#with (association-description association.description ext) as |description| ~}}
         !insertmacro APP_ASSOCIATE "{{ext}}" "{{or association.name ext}}" "{{description}}" "$\"$INSTDIR\${MAINBINARYNAME}.exe$\",0" "Open with ${PRODUCTNAME}" "$\"$INSTDIR\${MAINBINARYNAME}.exe$\" $\"%1$\""
      {{/with}}
    {{/each}}
  {{/each}}

  ; Register deep links
  {{#each deep_link_protocols as |protocol| ~}}
    WriteRegStr SHCTX "Software\Classes\\{{protocol}}" "URL Protocol" ""
    WriteRegStr SHCTX "Software\Classes\\{{protocol}}" "" "URL:${BUNDLEID} protocol"
    WriteRegStr SHCTX "Software\Classes\\{{protocol}}\DefaultIcon" "" "$\"$INSTDIR\${MAINBINARYNAME}.exe$\",0"
    WriteRegStr SHCTX "Software\Classes\\{{protocol}}\shell\open\command" "" "$\"$INSTDIR\${MAINBINARYNAME}.exe$\" $\"%1$\""
  {{/each}}

  ; Create uninstaller
  WriteUninstaller "$INSTDIR\uninstall.exe"

  ; Save $INSTDIR in registry for future installations
  WriteRegStr SHCTX "${MANUPRODUCTKEY}" "" $INSTDIR

  !if "${INSTALLMODE}" == "both"
    ; Save install mode to be selected by default for the next installation such as updating
    ; or when uninstalling
    WriteRegStr SHCTX "${UNINSTKEY}" $MultiUser.InstallMode 1
  !endif

  ; Remove old main binary if it doesn't match new main binary name
  ReadRegStr $OldMainBinaryName SHCTX "${UNINSTKEY}" "MainBinaryName"
  ${If} $OldMainBinaryName != ""
  ${AndIf} $OldMainBinaryName != "${MAINBINARYNAME}.exe"
    Delete "$INSTDIR\$OldMainBinaryName"
  ${EndIf}

  ; Save current MAINBINARYNAME for future updates
  WriteRegStr SHCTX "${UNINSTKEY}" "MainBinaryName" "${MAINBINARYNAME}.exe"

  ; Registry information for add/remove programs
  WriteRegStr SHCTX "${UNINSTKEY}" "DisplayName" "${PRODUCTNAME}"
  WriteRegStr SHCTX "${UNINSTKEY}" "DisplayIcon" "$\"$INSTDIR\${MAINBINARYNAME}.exe$\""
  WriteRegStr SHCTX "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr SHCTX "${UNINSTKEY}" "Publisher" "${MANUFACTURER}"
  WriteRegStr SHCTX "${UNINSTKEY}" "InstallLocation" "$\"$INSTDIR$\""
  WriteRegStr SHCTX "${UNINSTKEY}" "UninstallString" "$\"$INSTDIR\uninstall.exe$\""
  WriteRegDWORD SHCTX "${UNINSTKEY}" "NoModify" "1"
  WriteRegDWORD SHCTX "${UNINSTKEY}" "NoRepair" "1"

  ${GetSize} "$INSTDIR" "/M=uninstall.exe /S=0K /G=0" $InstalledSize $InstalledFileCount $InstalledDirCount
  IntOp $InstalledSize $InstalledSize + ${ESTIMATEDSIZE}
  IntFmt $InstalledSize "0x%08X" $InstalledSize
  WriteRegDWORD SHCTX "${UNINSTKEY}" "EstimatedSize" "$InstalledSize"

  !if "${HOMEPAGE}" != ""
    WriteRegStr SHCTX "${UNINSTKEY}" "URLInfoAbout" "${HOMEPAGE}"
    WriteRegStr SHCTX "${UNINSTKEY}" "URLUpdateInfo" "${HOMEPAGE}"
    WriteRegStr SHCTX "${UNINSTKEY}" "HelpLink" "${HOMEPAGE}"
  !endif

  ; Create start menu shortcut
  !insertmacro MUI_STARTMENU_WRITE_BEGIN Application
    Call CreateOrUpdateStartMenuShortcut
  !insertmacro MUI_STARTMENU_WRITE_END

  ; Create desktop shortcut for silent and passive installers
  ; because finish page will be skipped
  ${If} $PassiveMode = 1
  ${OrIf} ${Silent}
    Call CreateOrUpdateDesktopShortcut
  ${EndIf}

  !ifmacrodef NSIS_HOOK_POSTINSTALL
    !insertmacro NSIS_HOOK_POSTINSTALL
  !endif

  ; Auto close this page for passive mode
  ${If} $PassiveMode = 1
    SetAutoClose true
  ${EndIf}
SectionEnd

; Arguments passed with the `/ARGS` flag,
; forwarded to the app when it is started by the installer
Var LaunchArgs

Function .onInstSuccess
  ; Check for `/R` flag only in silent and passive installers because
  ; GUI installer has a toggle for the user to (re)start the app
  ${If} $PassiveMode = 1
  ${OrIf} ${Silent}
    ${GetParameters} $InstallerArgs
    ${GetOptions} $InstallerArgs "/R" $LaunchArgs
    ${IfNot} ${Errors}
      ${GetOptions} $InstallerArgs "/ARGS" $LaunchArgs
      nsis_tauri_utils::RunAsUser "$INSTDIR\${MAINBINARYNAME}.exe" "$LaunchArgs"
    ${EndIf}
  ${EndIf}
FunctionEnd

Function un.onInit
  !insertmacro SetContext

  !if "${INSTALLMODE}" == "both"
    !insertmacro MULTIUSER_UNINIT
  !endif

  !insertmacro MUI_UNGETLANGUAGE

  ${un.GetParameters} $InstallerArgs
  ${GetOptions} $InstallerArgs "/P" $PassiveMode
  ${IfNot} ${Errors}
    StrCpy $PassiveMode 1
  ${EndIf}

  ${GetOptions} $InstallerArgs "/UPDATE" $UpdateMode
  ${IfNot} ${Errors}
    StrCpy $UpdateMode 1
  ${EndIf}

  ; Delete app data without user interaction (e.g. in silent or passive mode),
  ; also pre-checks the `Delete app data` check box in interactive mode
  ${GetOptions} $InstallerArgs "/DELETEAPPDATA" $DeleteAppDataCheckboxState
  ${IfNot} ${Errors}
    StrCpy $DeleteAppDataCheckboxState 1
  ${EndIf}
FunctionEnd

{{#if deep_link_protocols}}
; Command a deep link protocol is registered to open,
; used to check whether the protocol belongs to this app
Var DeepLinkCommand
{{/if}}

Section Uninstall

  !ifmacrodef NSIS_HOOK_PREUNINSTALL
    !insertmacro NSIS_HOOK_PREUNINSTALL
  !endif

  !insertmacro CheckIfAppIsRunning "$INSTDIR\${MAINBINARYNAME}.exe" "${PRODUCTNAME}"

  ; Delete the app directory and its content from disk
  ; Copy main executable
  Delete "$INSTDIR\${MAINBINARYNAME}.exe"

  ; Delete resources
  {{#each resources}}
    Delete "$INSTDIR\\{{this.[1]}}"
  {{/each}}

  ; Delete external binaries
  {{#each binaries}}
    Delete "$INSTDIR\\{{this}}"
  {{/each}}

  ; Delete app associations
  {{#each file_associations as |association| ~}}
    {{#each association.ext as |ext| ~}}
      !insertmacro APP_UNASSOCIATE "{{ext}}" "{{or association.name ext}}"
    {{/each}}
  {{/each}}

  ; Delete deep links
  {{#each deep_link_protocols as |protocol| ~}}
    ReadRegStr $DeepLinkCommand SHCTX "Software\Classes\\{{protocol}}\shell\open\command" ""
    ${If} $DeepLinkCommand == "$\"$INSTDIR\${MAINBINARYNAME}.exe$\" $\"%1$\""
      DeleteRegKey SHCTX "Software\Classes\\{{protocol}}"
    ${EndIf}
  {{/each}}


  ; Delete uninstaller
  Delete "$INSTDIR\uninstall.exe"

  {{#each resources_ancestors}}
  RMDir /REBOOTOK "$INSTDIR\\{{this}}"
  {{/each}}
  RMDir "$INSTDIR"

  ; Remove shortcuts if not updating
  ${If} $UpdateMode <> 1
    !insertmacro DeleteAppUserModelId

    ; Remove start menu shortcut
    !insertmacro MUI_STARTMENU_GETFOLDER Application $AppStartMenuFolder
    !insertmacro IsShortcutTarget "$SMPROGRAMS\$AppStartMenuFolder\${PRODUCTNAME}.lnk" "$INSTDIR\${MAINBINARYNAME}.exe"
    Pop $ShortcutTargetMatches
    ${If} $ShortcutTargetMatches = 1
      !insertmacro UnpinShortcut "$SMPROGRAMS\$AppStartMenuFolder\${PRODUCTNAME}.lnk"
      Delete "$SMPROGRAMS\$AppStartMenuFolder\${PRODUCTNAME}.lnk"
      RMDir "$SMPROGRAMS\$AppStartMenuFolder"
    ${EndIf}
    !insertmacro IsShortcutTarget "$SMPROGRAMS\${PRODUCTNAME}.lnk" "$INSTDIR\${MAINBINARYNAME}.exe"
    Pop $ShortcutTargetMatches
    ${If} $ShortcutTargetMatches = 1
      !insertmacro UnpinShortcut "$SMPROGRAMS\${PRODUCTNAME}.lnk"
      Delete "$SMPROGRAMS\${PRODUCTNAME}.lnk"
    ${EndIf}

    ; Remove desktop shortcuts
    !insertmacro IsShortcutTarget "$DESKTOP\${PRODUCTNAME}.lnk" "$INSTDIR\${MAINBINARYNAME}.exe"
    Pop $ShortcutTargetMatches
    ${If} $ShortcutTargetMatches = 1
      !insertmacro UnpinShortcut "$DESKTOP\${PRODUCTNAME}.lnk"
      Delete "$DESKTOP\${PRODUCTNAME}.lnk"
    ${EndIf}
  ${EndIf}

  ; Remove registry information for add/remove programs
  !if "${INSTALLMODE}" == "both"
    DeleteRegKey SHCTX "${UNINSTKEY}"
  !else if "${INSTALLMODE}" == "perMachine"
    DeleteRegKey HKLM "${UNINSTKEY}"
  !else
    DeleteRegKey HKCU "${UNINSTKEY}"
  !endif

  ; Removes the Autostart entry for ${PRODUCTNAME} from the HKCU Run key if it exists.
  ; This ensures the program does not launch automatically after uninstallation if it exists.
  ; If it doesn't exist, it does nothing.
  ; We do this when not updating (to preserve the registry value on updates)
  ${If} $UpdateMode <> 1
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "${PRODUCTNAME}"
  ${EndIf}

  ; Delete app data if the checkbox is selected
  ; and if not updating
  ${If} $DeleteAppDataCheckboxState = 1
  ${AndIf} $UpdateMode <> 1
    ; Clear the install location $INSTDIR from registry
    DeleteRegKey SHCTX "${MANUPRODUCTKEY}"
    DeleteRegKey /ifempty SHCTX "${MANUKEY}"

    ; Clear the install language from registry
    DeleteRegValue HKCU "${MANUPRODUCTKEY}" "Installer Language"
    DeleteRegKey /ifempty HKCU "${MANUPRODUCTKEY}"
    DeleteRegKey /ifempty HKCU "${MANUKEY}"

    SetShellVarContext current
    RmDir /r "$APPDATA\${BUNDLEID}"
    RmDir /r "$LOCALAPPDATA\${BUNDLEID}"
  ${EndIf}

  !ifmacrodef NSIS_HOOK_POSTUNINSTALL
    !insertmacro NSIS_HOOK_POSTUNINSTALL
  !endif

  ; Auto close if passive mode or updating
  ${If} $PassiveMode = 1
  ${OrIf} $UpdateMode = 1
    SetAutoClose true
  ${EndIf}
SectionEnd

!if "${INSTALLMODE}" == "both"
Function SetMultiUserInstallLocation
  ; MultiUser defaults to the installer's Program Files folder. Use the app's
  ; architecture when a native x64 installer contains a 32-bit application.
  !if "${ARCH}" == "x86"
    ${If} $MultiUser.InstallMode == "AllUsers"
      StrCpy $INSTDIR "$PROGRAMFILES32\${PRODUCTNAME}"
    ${EndIf}
  !endif

  Call RestorePreviousInstallLocation
FunctionEnd
!endif

Function RestorePreviousInstallLocation
  ; Install dir passed with `/D=` takes precedence
  ${If} $CmdLineInstallDir != ""
    StrCpy $INSTDIR $CmdLineInstallDir
    Return
  ${EndIf}

  Call GetPreviousInstallLocation
  StrCmp $PreviousInstallDir "" +2 0
    StrCpy $INSTDIR $PreviousInstallDir
FunctionEnd

Function GetPreviousInstallLocation
  ; The registered uninstaller path does not depend on the publisher, which may
  ; have changed since the previous installation. Strip its surrounding quotes.
  ReadRegStr $PreviousInstallDir SHCTX "${UNINSTKEY}" "UninstallString"
  StrCpy $PreviousInstallDir $PreviousInstallDir -1 1
  ${GetParent} $PreviousInstallDir $PreviousInstallDir
FunctionEnd

Function Skip
  Abort
FunctionEnd

Function SkipIfPassive
  ${IfThen} $PassiveMode = 1  ${|} Abort ${|}
FunctionEnd
Function un.SkipIfPassive
  ${IfThen} $PassiveMode = 1  ${|} Abort ${|}
FunctionEnd

; =============================================================================
; Aurora Field Dossier — Custom Dark Charcoal & Nixie-Amber Theme Helpers
; =============================================================================
!macro DarkEnableExplorerTheme HWND_REG
  Push $5
  Push $6
  Push $7
  System::Call 'kernel32::GetModuleHandleW(w "uxtheme.dll") p .r5'
  ${If} $5 == 0
    System::Call 'kernel32::LoadLibraryW(w "uxtheme.dll") p .r5'
  ${EndIf}
  ${If} $5 != 0
    System::Call 'kernel32::GetProcAddress(p r5, i 133) p .r6'
    ${If} $6 != 0
      System::Call '::$6(p ${HWND_REG}, i 1) i .r7'
    ${EndIf}
  ${EndIf}
  System::Call 'uxtheme::SetWindowTheme(p ${HWND_REG}, w "DarkMode_Explorer", p 0)'
  Pop $7
  Pop $6
  Pop $5
!macroend

!macro DarkStyleDivider CTL_ID
  GetDlgItem $0 $HWNDPARENT ${CTL_ID}
  ${If} $0 != 0
    System::Call '*(i 0, i 0, i 0, i 0) p .r2'
    System::Call 'user32::GetWindowRect(p r0, p r2)'
    System::Call '*$2(i .r3, i, i .r4, i)'
    System::Free $2
    IntOp $4 $4 - $3
    System::Call 'user32::GetWindowLongW(p r0, i -16) i .r1'
    IntOp $1 $1 & 0xFFFFFFE0 ; clear SS_TYPEMASK / SS_ETCHEDHORZ -> SS_LEFT
    System::Call 'user32::SetWindowLongW(p r0, i -16, i r1)'
    System::Call 'user32::SetWindowPos(p r0, p 0, i 0, i 0, i r4, i 1, i 0x0026)' ; SWP_NOMOVE|SWP_NOZORDER|SWP_FRAMECHANGED
    SetCtlColors $0 "" 0x2A2F36
  ${EndIf}
!macroend

!macro DarkInitWindowImpl
  Push $0
  Push $1
  Push $2
  Push $3
  Push $4

  ; Opt process into Windows 10/11 dark mode (uxtheme ordinals 135/133/136; safe no-op on older OS)
  System::Call 'kernel32::GetModuleHandleW(w "uxtheme.dll") p .r1'
  ${If} $1 == 0
    System::Call 'kernel32::LoadLibraryW(w "uxtheme.dll") p .r1'
  ${EndIf}
  ${If} $1 != 0
    System::Call 'kernel32::GetProcAddress(p r1, i 135) p .r2' ; SetPreferredAppMode
    ${If} $2 != 0
      System::Call '::$2(i 2) i .r3' ; ForceDark = 2
    ${EndIf}
    System::Call 'kernel32::GetProcAddress(p r1, i 133) p .r2' ; AllowDarkModeForWindow
    ${If} $2 != 0
      System::Call '::$2(p $HWNDPARENT, i 1) i .r3'
    ${EndIf}
    System::Call 'kernel32::GetProcAddress(p r1, i 136) p .r2' ; FlushMenuThemes
    ${If} $2 != 0
      System::Call '::$2()'
    ${EndIf}
  ${EndIf}

  ; Native Windows 10/11 Immersive Dark Mode title bar (20 = Win10 20H1+/Win11, 19 = fallback)
  System::Call 'dwmapi::DwmSetWindowAttribute(p $HWNDPARENT, i 20, *i 1, i 4) i .r0'
  ${If} $0 != 0
    System::Call 'dwmapi::DwmSetWindowAttribute(p $HWNDPARENT, i 19, *i 1, i 4) i .r0'
  ${EndIf}

  ; Outer wizard frame background & body text
  SetCtlColors $HWNDPARENT 0xE6EDF3 0x0C0D0F

  ; Header banner background rect & bitmap container (seamless blend with right-aligned header.bmp)
  GetDlgItem $0 $HWNDPARENT 1034
  ${If} $0 != 0
    SetCtlColors $0 "" 0x0C0D0F
  ${EndIf}
  GetDlgItem $0 $HWNDPARENT 1046
  ${If} $0 != 0
    SetCtlColors $0 "" 0x0C0D0F
  ${EndIf}

  ; Header title (Nixie-amber) & subtitle (light gray-white)
  GetDlgItem $0 $HWNDPARENT 1037
  ${If} $0 != 0
    SetCtlColors $0 0xF59E0B 0x0C0D0F
  ${EndIf}
  GetDlgItem $0 $HWNDPARENT 1038
  ${If} $0 != 0
    SetCtlColors $0 0xE6EDF3 0x0C0D0F
  ${EndIf}

  ; Clean single-pass footer branding (remove WS_DISABLED double-shadow etching)
  GetDlgItem $0 $HWNDPARENT 1028
  ${If} $0 != 0
    EnableWindow $0 1
    SetCtlColors $0 0x8B949E 0x0C0D0F
  ${EndIf}
  GetDlgItem $0 $HWNDPARENT 1256
  ${If} $0 != 0
    ShowWindow $0 ${SW_HIDE}
  ${EndIf}

  ; Soft 1px #2A2F36 horizontal dividers (replacing bright white SS_ETCHEDHORZ lines)
  !insertmacro DarkStyleDivider 1035
  !insertmacro DarkStyleDivider 1036

  ; Native Windows dark-mode theming for main wizard buttons (< Back, Next >, Cancel)
  GetDlgItem $0 $HWNDPARENT 1
  ${If} $0 != 0
    !insertmacro DarkEnableExplorerTheme $0
  ${EndIf}
  GetDlgItem $0 $HWNDPARENT 2
  ${If} $0 != 0
    !insertmacro DarkEnableExplorerTheme $0
  ${EndIf}
  GetDlgItem $0 $HWNDPARENT 3
  ${If} $0 != 0
    !insertmacro DarkEnableExplorerTheme $0
  ${EndIf}

  Pop $4
  Pop $3
  Pop $2
  Pop $1
  Pop $0
!macroend

!macro DarkStyleInnerPageImpl
  Push $0
  Push $1
  Push $2
  Push $3
  Push $4

  StrCpy $0 0
  ${Do}
    System::Call 'user32::FindWindowExW(p $HWNDPARENT, p $0, w "#32770", p 0) p .r0'
    ${If} $0 == 0
      ${ExitDo}
    ${EndIf}
    SetCtlColors $0 0xE6EDF3 0x0C0D0F

    StrCpy $1 0
    ${Do}
      System::Call 'user32::FindWindowExW(p $0, p $1, p 0, p 0) p .r1'
      ${If} $1 == 0
        ${ExitDo}
      ${EndIf}

      System::Call 'user32::GetClassNameW(p $1, w .r2, i 64)'
      System::Call 'user32::GetWindowLongW(p $1, i -16) i .r3'

      ${If} $2 == "Static"
        IntOp $4 $3 & 0x1F ; SS_TYPEMASK
        ${If} $4 == 14 ; SS_BITMAP (keep DPI margins around sidebar.bmp dark)
          SetCtlColors $1 "" 0x0C0D0F
        ${ElseIf} $4 != 3 ; Skip SS_ICON
          SetCtlColors $1 0xE6EDF3 0x0C0D0F
        ${EndIf}
      ${ElseIf} $2 == "Edit"
        !insertmacro DarkEnableExplorerTheme $1
        SetCtlColors $1 0xE6EDF3 0x141619
      ${ElseIf} $2 == "SysListView32"
        !insertmacro DarkEnableExplorerTheme $1
        SendMessage $1 0x1001 0 0x191614 ; LVM_SETBKCOLOR (#141619)
        SendMessage $1 0x1026 0 0x191614 ; LVM_SETTEXTBKCOLOR (#141619)
        SendMessage $1 0x1024 0 0xF3EDE6 ; LVM_SETTEXTCOLOR (#E6EDF3)
      ${ElseIf} $2 == "msctls_progress32"
        System::Call 'uxtheme::SetWindowTheme(p $1, w "", w "")'
        SendMessage $1 0x2001 0 0x191614 ; PBM_SETBKCOLOR (#141619)
        SendMessage $1 0x0409 0 0x0B9EF5 ; PBM_SETBARCOLOR (#F59E0B)
      ${ElseIf} $2 == "Button"
        IntOp $4 $3 & 0x0F ; BS_TYPEMASK
        ${If} $4 == 0 ; BS_PUSHBUTTON (e.g., Browse..., Show details)
        ${OrIf} $4 == 1 ; BS_DEFPUSHBUTTON
          !insertmacro DarkEnableExplorerTheme $1
        ${ElseIf} $4 == 7 ; BS_GROUPBOX
          System::Call 'uxtheme::SetWindowTheme(p $1, w "", w "")'
          SetCtlColors $1 0xF59E0B 0x0C0D0F
        ${ElseIf} $4 == 2 ; BS_CHECKBOX
        ${OrIf} $4 == 3 ; BS_AUTOCHECKBOX
        ${OrIf} $4 == 4 ; BS_RADIOBUTTON
        ${OrIf} $4 == 9 ; BS_AUTORADIOBUTTON
          !insertmacro DarkEnableExplorerTheme $1
          SetCtlColors $1 0xE6EDF3 0x0C0D0F
        ${EndIf}
      ${EndIf}
    ${Loop}
  ${Loop}

  Pop $4
  Pop $3
  Pop $2
  Pop $1
  Pop $0
!macroend

Function DarkOnGUIInit
  !insertmacro DarkInitWindowImpl
FunctionEnd

Function un.DarkOnGUIInit
  !insertmacro DarkInitWindowImpl
FunctionEnd

Function DarkShowInnerPage
  !insertmacro DarkStyleInnerPageImpl
FunctionEnd

Function un.DarkShowInnerPage
  !insertmacro DarkStyleInnerPageImpl
FunctionEnd

Function DarkShowWelcome
  Call DarkShowInnerPage
  SetCtlColors $mui.WelcomePage.Title 0xF59E0B 0x0C0D0F
  SetCtlColors $mui.WelcomePage.Image "" 0x0C0D0F
FunctionEnd

Function DarkShowFinish
  Call DarkShowInnerPage
  SetCtlColors $mui.FinishPage.Title 0xF59E0B 0x0C0D0F
  SetCtlColors $mui.FinishPage.Image "" 0x0C0D0F
FunctionEnd

Function un.DarkShowConfirm
  Call un.ConfirmShow
  Call un.DarkShowInnerPage
FunctionEnd