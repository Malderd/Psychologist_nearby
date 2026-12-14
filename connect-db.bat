@echo off
chcp 65001 >nul
setlocal
title Психолог рядом - Подключение к базе данных

set "SSH_KEY=%USERPROFILE%\.ssh\psychologist_student"
set "SSH_SERVER=student_db@46.173.25.213"
set "LOCAL_PORT=3307"

echo.
echo ====================================================
echo          ПСИХОЛОГ РЯДОМ - ПОДКЛЮЧЕНИЕ К БД
echo ====================================================
echo.
echo   Сервер: Beget VPS
echo   База данных: psychologist_dev
echo   Локальный порт: %LOCAL_PORT%
echo.
echo ----------------------------------------------------
echo.

REM Проверка наличия SSH
where ssh >nul 2>&1
if errorlevel 1 (
    color 0C
    echo [ОШИБКА] SSH-клиент не установлен.
    echo Установите OpenSSH Client в настройках Windows.
    echo.
    pause
    exit /b 1
)

echo [OK] SSH-клиент найден.

REM Автоматический выбор входа. Аргумент password позволяет проверить вход без ключа.
set "DB_AUTH=password"
set "SSH_SERVER=student_access@46.173.25.213"
if exist "%SSH_KEY%" if /I not "%~1"=="password" (
    set "DB_AUTH=key"
    set "SSH_SERVER=student_db@46.173.25.213"
)

REM Проверка занятости порта
powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 3307 -State Listen -ErrorAction SilentlyContinue) { exit 1 }"

if errorlevel 1 (
    color 0E
    echo.
    echo [ВНИМАНИЕ] Порт 3307 уже занят.
    echo Возможно, подключение уже запущено.
    echo Проверьте другие открытые окна подключения.
    echo.
    pause
    exit /b 1
)

echo [OK] Порт 3307 свободен.
echo.
echo ----------------------------------------------------
echo.
echo Устанавливается соединение с сервером...
if "%DB_AUTH%"=="key" (
    echo [student_db] Введите пароль вашего SSH-ключа, если потребуется.
) else (
    echo [student_access] Введите общий пароль SSH для студентов.
    echo Пароль MySQL здесь не используется.
)
echo При вводе символы не отображаются.
echo.

powershell -NoProfile -Command ^
 "$key = $env:SSH_KEY;" ^
 "if ($env:DB_AUTH -eq 'key') { $auth = '-o PreferredAuthentications=publickey -i ' + [char]34 + $key + [char]34 } else { $auth = '-o PreferredAuthentications=password -o PubkeyAuthentication=no' };" ^
 "$arguments = $auth + ' -N -o IdentitiesOnly=yes -o ExitOnForwardFailure=yes -o ConnectTimeout=15 -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -L 127.0.0.1:3307:127.0.0.1:3306 ' + $env:SSH_SERVER;" ^
 "$process = Start-Process ssh.exe -ArgumentList $arguments -NoNewWindow -PassThru;" ^
 "try {" ^
 "  $connected = $false;" ^
 "  while (-not $process.HasExited) {" ^
 "    Start-Sleep -Milliseconds 800;" ^
 "    $listener = Get-NetTCPConnection -LocalPort 3307 -State Listen -OwningProcess $process.Id -ErrorAction SilentlyContinue;" ^
 "    if ($listener) {" ^
 "      $client = New-Object System.Net.Sockets.TcpClient;" ^
 "      try {" ^
 "        $client.Connect('127.0.0.1',3307);" ^
 "        $stream = $client.GetStream();" ^
 "        $stream.ReadTimeout = 5000;" ^
 "        $bytes = New-Object byte[] 5;" ^
 "        $total = 0;" ^
 "        while ($total -lt 5) {" ^
 "          $n = $stream.Read($bytes,$total,5-$total);" ^
 "          if ($n -eq 0) { break };" ^
 "          $total += $n;" ^
 "        };" ^
 "        if ($total -eq 5 -and $bytes[4] -eq 10) { $connected = $true };" ^
 "      } catch {} finally { $client.Dispose() };" ^
 "      break;" ^
 "    };" ^
 "  };" ^
 "  if ($connected) {" ^
 "    Write-Host '';" ^
 "    Write-Host '[OK] SSH-туннель установлен.' -ForegroundColor Green;" ^
 "    Write-Host '[OK] Сервер MySQL доступен.' -ForegroundColor Green;" ^
 "    Write-Host '';" ^
 "    Write-Host '====================================================' -ForegroundColor Green;" ^
 "    Write-Host '             ПОДКЛЮЧЕНИЕ УСТАНОВЛЕНО' -ForegroundColor Green;" ^
 "    Write-Host '====================================================' -ForegroundColor Green;" ^
 "    Write-Host '';" ^
 "    Write-Host 'Можно запускать проект в Visual Studio (F5).' -ForegroundColor Cyan;" ^
 "    Write-Host '';" ^
 "    Write-Host 'Не закрывайте это окно во время работы.' -ForegroundColor Yellow;" ^
 "    Write-Host 'Для отключения нажмите Ctrl+C.';" ^
 "    $process.WaitForExit();" ^
 "    Write-Host 'Соединение завершено.' -ForegroundColor Yellow;" ^
 "  } else {" ^
 "    Write-Host '[ОШИБКА] Не удалось подключиться к MySQL.' -ForegroundColor Red;" ^
 "    Write-Host 'Проверьте сообщение SSH выше, пароль и доступ к серверу.';" ^
 "    exit 1;" ^
 "  };" ^
 "} finally {" ^
 "  if (-not $process.HasExited) { $process.Kill() };" ^
 "}"

echo.
pause
endlocal