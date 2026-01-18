# ClearWork Backend Startup Script
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Starting ClearWork Backend Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location backend

Write-Host "Checking Java installation..." -ForegroundColor Yellow
$javaVersion = java -version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Java is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Java 21 and try again." -ForegroundColor Red
    pause
    exit 1
}
Write-Host $javaVersion[0]

Write-Host ""
Write-Host "Checking Maven wrapper files..." -ForegroundColor Yellow
if (-not (Test-Path ".mvn\wrapper\maven-wrapper.properties")) {
    Write-Host "Maven wrapper properties file is missing. Creating it..." -ForegroundColor Yellow
    
    # Create wrapper directory if it doesn't exist
    if (-not (Test-Path ".mvn\wrapper")) {
        New-Item -ItemType Directory -Force -Path ".mvn\wrapper" | Out-Null
    }
    
    # Create properties file
    Set-Content -Path ".mvn\wrapper\maven-wrapper.properties" -Value "distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.6/apache-maven-3.9.6-bin.zip"
    
    # Download wrapper JAR if missing
    if (-not (Test-Path ".mvn\wrapper\maven-wrapper.jar")) {
        Write-Host "Downloading Maven wrapper JAR..." -ForegroundColor Yellow
        try {
            Invoke-WebRequest -Uri "https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar" -OutFile ".mvn\wrapper\maven-wrapper.jar"
            Write-Host "Maven wrapper files created successfully!" -ForegroundColor Green
        } catch {
            Write-Host "ERROR: Failed to download Maven wrapper JAR" -ForegroundColor Red
            Write-Host "Please check your internet connection and try again." -ForegroundColor Red
            pause
            exit 1
        }
    }
}

Write-Host ""
Write-Host "Building and starting Spring Boot application..." -ForegroundColor Yellow
Write-Host "Backend will run on http://localhost:8081" -ForegroundColor Green
Write-Host ""

if (Test-Path "mvnw.cmd") {
    & .\mvnw.cmd spring-boot:run
} else {
    Write-Host "ERROR: Maven wrapper not found!" -ForegroundColor Red
    exit 1
}



