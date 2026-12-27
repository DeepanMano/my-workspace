@echo off
rem Adds a Windows task that reads new logs every Monday and opens the page once a month.
rem Run "schedule-monthly.cmd off" to remove it.
setlocal
if not defined TASK set "TASK=Claude Code usage"
set "SCRIPT=%~dp0usage.mjs"
if /i "%~1"=="off" (
  powershell -NoProfile -Command "Unregister-ScheduledTask -TaskName $env:TASK -Confirm:$false -ErrorAction Stop; 'Schedule removed.'"
) else (
  powershell -NoProfile -Command "$ErrorActionPreference='Stop'; $node=(Get-Command node.exe).Source; $q=[char]34; $a=New-ScheduledTaskAction -Execute 'conhost.exe' -Argument ('--headless '+$q+$node+$q+' '+$q+$env:SCRIPT+$q+' --monthly'); $t=New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 10am; $s=New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries; $null=Register-ScheduledTask -TaskName $env:TASK -Action $a -Trigger $t -Settings $s -Force; 'Schedule added. Next run: '+(Get-ScheduledTaskInfo -TaskName $env:TASK).NextRunTime"
)
if not defined NOPAUSE pause
