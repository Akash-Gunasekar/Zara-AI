; electron-builder includes this file from buildResources in the Windows installer.
; The installer is a normal window (not one-click): it stays open for the whole install and lists
; each step, including the Docker Desktop install, in the details pane.

!macro customHeader
  ShowInstDetails show
!macroend

!macro customInit
  ; Port check, before the window opens. The app serves its web UI on a local port (default
  ; 45173). If another program uses it, the next free port is chosen; the app reads the same choice.
  InitPluginsDir
  File "/oname=$PLUGINSDIR\port-check.ps1" "${BUILD_RESOURCES_DIR}\installer\port-check.ps1"
  nsExec::ExecToStack `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$PLUGINSDIR\port-check.ps1"`
  Pop $0
  Pop $1
!macroend

!macro customInstall
  DetailPrint "Step 1 of 3: checking the network port"
  ; The port check wrote its choice here before the window opened.
  StrCpy $2 "45173"
  ClearErrors
  FileOpen $3 "$APPDATA\Zara\install-port.txt" r
  ${IfNot} ${Errors}
    FileRead $3 $2
    FileClose $3
  ${EndIf}
  ${If} $2 > 1023
  ${AndIf} $2 <> 45173
    DetailPrint "Port 45173 is already in use by another program. Zara will use port $2 instead."
    MessageBox MB_OK|MB_ICONINFORMATION "Port 45173, the one Zara normally uses, is already in use by another program.$\r$\n$\r$\nZara will use port $2 instead. No action is needed." /SD IDOK
  ${Else}
    DetailPrint "Port 45173 is free."
  ${EndIf}

  DetailPrint "Step 2 of 3: checking virtualization and Docker Desktop"
  nsExec::ExecToStack `powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$$cs=Get-CimInstance Win32_ComputerSystem; $$cpu=Get-CimInstance Win32_Processor | Select-Object -First 1; if($$cs.HypervisorPresent -or $$cpu.VirtualizationFirmwareEnabled){exit 0}else{exit 1}"`
  Pop $0
  Pop $1
  ${If} $0 <> 0
    DetailPrint "Virtualization looks turned off. Docker Desktop cannot start without it."
    MessageBox MB_OK|MB_ICONEXCLAMATION "Virtualization appears to be turned off on this computer. Docker Desktop, which Zara needs, cannot start without it.$\r$\n$\r$\nAfter this install finishes, restart the computer, open the BIOS/UEFI settings and turn on Intel VT-x or AMD SVM (virtualization). Then start Zara again." /SD IDOK
  ${Else}
    DetailPrint "Virtualization is available."
  ${EndIf}
  nsExec::ExecToStack `cmd.exe /c where docker`
  Pop $0
  Pop $1
  ${If} $0 = 0
  ${OrIf} ${FileExists} "$PROGRAMFILES64\Docker\Docker\Docker Desktop.exe"
    DetailPrint "Docker Desktop is already installed."
  ${Else}
    DetailPrint "Docker Desktop was not found."
    MessageBox MB_YESNO|MB_ICONQUESTION "Zara needs Docker Desktop, which was not found on this computer.$\r$\n$\r$\nInstall it now? This takes several minutes. Windows will ask for permission: choose Yes." /SD IDNO IDNO zara_skip_docker
    DetailPrint "Installing Docker Desktop. Keep this window open."
    DetailPrint "Windows will show a permission prompt. Choose Yes, then wait: this can take several minutes."
    nsExec::ExecToLog `winget install -e --id Docker.DockerDesktop --silent --accept-package-agreements --accept-source-agreements`
    Pop $0
    ${If} $0 = 0
      DetailPrint "Docker Desktop installed. Windows may ask for a restart; Zara will finish setting up afterwards."
    ${Else}
      DetailPrint "The automatic Docker install did not finish (code $0). Opening the Docker download page."
      ExecShell "open" "https://www.docker.com/products/docker-desktop/"
      MessageBox MB_OK|MB_ICONINFORMATION "The automatic Docker install did not finish. The Docker Desktop download page was opened: install it, then start Zara." /SD IDOK
    ${EndIf}
    zara_skip_docker:
  ${EndIf}

  DetailPrint "Step 3 of 3: Zara files installed"
  DetailPrint "When you finish, Zara opens and sets up its services: it creates its database, downloads its images and starts them. A progress window shows each step."
!macroend

!macro customUnInstall
  ; Pages installed as apps start Zara itself, so their shortcuts and data go with it. An
  ; update also runs the uninstaller first; it keeps them.
  ${ifNot} ${isUpdated}
    RMDir /r "$APPDATA\Microsoft\Windows\Start Menu\Programs\Zara Apps"
    RMDir /r "$APPDATA\Zara Apps"
  ${endIf}
!macroend
