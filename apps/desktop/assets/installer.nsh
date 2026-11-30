; electron-builder includes this file from buildResources in the Windows installer.

!macro customInit
  ; 1. Port check. The app serves its web UI on a local port (default 45173). If another program
  ;    already uses it, pick the next free one and tell the person; the app reads the same choice.
  InitPluginsDir
  File "/oname=$PLUGINSDIR\port-check.ps1" "${BUILD_RESOURCES_DIR}\installer\port-check.ps1"
  nsExec::ExecToStack `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$PLUGINSDIR\port-check.ps1"`
  Pop $0
  Pop $1
  ${If} $0 > 1023
  ${AndIf} $0 <> 45173
    MessageBox MB_OK|MB_ICONINFORMATION "Port 45173, the one Zara normally uses, is already in use by another program.$\r$\n$\r$\nZara will use port $0 instead. No action is needed." /SD IDOK
  ${EndIf}

  ; 2. Docker Desktop runs Zara's services. Offer to install it when it is missing.
  nsExec::ExecToStack `cmd.exe /c where docker`
  Pop $0
  Pop $1
  ${If} $0 <> 0
  ${AndIfNot} ${FileExists} "$PROGRAMFILES64\Docker\Docker\Docker Desktop.exe"
    MessageBox MB_YESNO|MB_ICONQUESTION "Zara needs Docker Desktop, which was not found on this computer.$\r$\n$\r$\nInstall it now? This takes a few minutes and may ask for administrator permission and a restart." /SD IDNO IDNO zara_skip_docker
    nsExec::ExecToLog `winget install -e --id Docker.DockerDesktop --silent --accept-package-agreements --accept-source-agreements`
    Pop $0
    ${If} $0 <> 0
      ExecShell "open" "https://www.docker.com/products/docker-desktop/"
      MessageBox MB_OK|MB_ICONINFORMATION "The automatic Docker install did not finish. The Docker Desktop download page was opened: install it, then start Zara." /SD IDOK
    ${Else}
      MessageBox MB_OK|MB_ICONINFORMATION "Docker Desktop was installed. Start it once and accept its terms; restart Windows if it asks. Zara finishes its own setup the first time it opens." /SD IDOK
    ${EndIf}
    zara_skip_docker:
  ${EndIf}
!macroend

!macro customUnInstall
  ; Pages installed as apps start Zara itself, so their shortcuts and data go with it. An
  ; update also runs the uninstaller first; it keeps them.
  ${ifNot} ${isUpdated}
    RMDir /r "$APPDATA\Microsoft\Windows\Start Menu\Programs\Zara Apps"
    RMDir /r "$APPDATA\Zara Apps"
  ${endIf}
!macroend
