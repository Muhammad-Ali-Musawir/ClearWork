@echo off
echo ========================================
echo Starting ClearWork Backend Server
echo ========================================
echo.

cd backend

echo Checking Java installation...
java -version
if %errorlevel% neq 0 (
    echo ERROR: Java is not installed or not in PATH
    echo Please install Java 21 and try again.
    pause
    exit /b 1
)

echo.
echo Checking Maven wrapper files...
if not exist ".mvn\wrapper\maven-wrapper.properties" (
    echo Maven wrapper properties file is missing. Creating it...
    if not exist ".mvn\wrapper" mkdir ".mvn\wrapper"
    echo distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.6/apache-maven-3.9.6-bin.zip > ".mvn\wrapper\maven-wrapper.properties"
    
    if not exist ".mvn\wrapper\maven-wrapper.jar" (
        echo Downloading Maven wrapper JAR...
        powershell -Command "Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar' -OutFile '.mvn\wrapper\maven-wrapper.jar'"
        if errorlevel 1 (
            echo ERROR: Failed to download Maven wrapper JAR
            echo Please check your internet connection and try again.
            pause
            exit /b 1
        )
        echo Maven wrapper files created successfully!
    )
)

echo.
echo Building and starting Spring Boot application...
echo Backend will run on http://localhost:8081
echo.

call mvnw.cmd spring-boot:run

pause



