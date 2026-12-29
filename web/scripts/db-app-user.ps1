# Gives the website its own database login, so the weekly rotation of the AWS-managed master
# password no longer breaks the site. Run it yourself, once, from D:\vx\website\web:
#   .\scripts\db-app-user.ps1
#
# What it does, in order:
#   1. Reads the current master password from AWS Secrets Manager (profile "ci").
#   2. Creates the database user "voxio_app" with a new random password (or resets it if it exists),
#      allowed to read and write the site's tables, but not to change or drop them.
#   3. Checks that voxio_app can log in.
#   4. In .env: DATABASE_URL uses voxio_app (fixed password, what the site runs on);
#      DIRECT_URL gets the current master password (only migrations use it). Old file: .env.bak.
#      Writes the same DATABASE_URL to .env.server-db, for you to copy into the server's settings.
# No password is printed. Running it again makes a new voxio_app password: update the server again.

$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')

$psql   = if ($env:PG_BIN) { Join-Path $env:PG_BIN 'psql.exe' } else { 'C:\Program Files\PostgreSQL\18\pgAdmin 4\runtime\psql.exe' }
$dbHost = 'voxio-db.ch2acoyqaz0v.ap-south-1.rds.amazonaws.com'
$secret = 'rds!db-69f52f64-dff7-46a0-94d7-e7c7e7308ab6'
$app    = 'voxio_app'

Write-Host '1/4 reading the master password from Secrets Manager'
$raw = aws secretsmanager get-secret-value --secret-id $secret --profile ci --region ap-south-1 --query SecretString --output text
if ($LASTEXITCODE -ne 0 -or -not $raw) { throw 'Could not read the secret. Log in to AWS (profile ci) and run this again.' }
$master = ($raw | ConvertFrom-Json).password
if (-not $master) { throw 'The secret has no password field.' }

# 48 hex characters: letters and digits only, so it is safe inside a URL.
$bytes = [byte[]]::new(24); [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$appPw = -join ($bytes | ForEach-Object { $_.ToString('x2') })

Write-Host "2/4 creating $app"
$env:PGSSLMODE = 'require'
$env:PGPASSWORD = $master
$sql = @'
SELECT format('CREATE ROLE voxio_app LOGIN PASSWORD %L', :'pw') WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'voxio_app') \gexec
SELECT format('ALTER ROLE voxio_app LOGIN PASSWORD %L', :'pw') \gexec
GRANT CONNECT ON DATABASE voxio TO voxio_app;
GRANT USAGE ON SCHEMA public TO voxio_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO voxio_app;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO voxio_app;
ALTER DEFAULT PRIVILEGES FOR ROLE voxio IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO voxio_app;
ALTER DEFAULT PRIVILEGES FOR ROLE voxio IN SCHEMA public GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO voxio_app;
'@
$sql | & $psql -h $dbHost -U voxio -d voxio -v ON_ERROR_STOP=1 -q -v "pw=$appPw"
if ($LASTEXITCODE -ne 0) { throw 'Creating the user failed. Nothing in .env was changed.' }

Write-Host "3/4 checking that $app can log in and read"
$env:PGPASSWORD = $appPw
& $psql -h $dbHost -U $app -d voxio -tAc "select count(*) from information_schema.tables where table_schema = 'public'" | Out-Null
if ($LASTEXITCODE -ne 0) { throw "$app could not log in. Nothing in .env was changed." }
Remove-Item Env:PGPASSWORD

Write-Host '4/4 updating .env and writing .env.server-db'
$appUrl    = "postgresql://${app}:$appPw@${dbHost}:5432/voxio?sslmode=require&connect_timeout=15"
$directUrl = "postgresql://voxio:$([uri]::EscapeDataString($master))@${dbHost}:5432/voxio?sslmode=require"
Copy-Item .env .env.bak -Force
$text = [IO.File]::ReadAllText((Resolve-Path .env))
foreach ($pair in @(@('DATABASE_URL', $appUrl), @('DIRECT_URL', $directUrl))) {
  $line = "$($pair[0])=`"$($pair[1])`""
  $pattern = "(?m)^$($pair[0])=.*$"
  if ($text -match $pattern) { $text = [regex]::Replace($text, $pattern, { param($m) $line }) } else { $text += "`n$line`n" }
}
[IO.File]::WriteAllText((Join-Path (Get-Location) '.env'), $text)
[IO.File]::WriteAllText((Join-Path (Get-Location) '.env.server-db'), "DATABASE_URL=`"$appUrl`"`n")

Write-Host 'Done. Old .env kept as .env.bak.'
Write-Host "Next: copy the line in .env.server-db into the server's DATABASE_URL, restart the site, then delete .env.server-db."
