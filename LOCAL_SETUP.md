# 🗄️ Local MySQL Setup Guide for MovieRanger

This guide will help you set up MySQL on your local Windows machine to work with MovieRanger.

---

## 📋 Prerequisites

- Windows 10/11
- Administrator access
- Internet connection

---

## ✅ Step 1: Install MySQL Server

### Option A: Using MySQL Installer (Recommended for Beginners)

1. **Download MySQL Installer**
   - Visit: https://dev.mysql.com/downloads/installer/
   - Download "MySQL Installer for Windows" (latest version)

2. **Run the Installer**
   - Run `mysql-installer-community-*.msi`
   - Choose "Developer Default" or "Server only"

3. **Configuration Steps**
   - Follow the setup wizard
   - Select "MySQL Server"
   - Port: `3306` (default)
   - Configuration Type: `Development Computer`
   - MySQL Server Type: `Standalone MySQL Server`
   - Authentication Method: `Use Legacy Authentication` (simpler for local development)

4. **Complete Installation**
   - Set MySQL root password: Leave **blank** (easier for local development)
   - Configure MySQL as a Windows Service: **Yes**
   - Service Name: `MySQL80` (or latest version)

---

### Option B: Using Windows Package Manager (Faster)

If you have Chocolatey installed:
```bash
choco install mysql-server -y
```

If you have Windows Package Manager (winget):
```bash
winget install MySQL.MySQL
```

---

## 🔍 Step 2: Verify MySQL Installation

Open PowerShell and run:
```bash
mysql --version
```

You should see something like: `mysql  Ver 8.0.x`

---

## 🗂️ Step 3: Create the Database Locally

### Option A: Using MySQL Command Line (Recommended)

1. **Open MySQL Command Line**
   ```bash
   mysql -u root -p
   ```
   - If password is blank (recommended), just press Enter

2. **Create Database and User**
   ```sql
   CREATE DATABASE IF NOT EXISTS movieRanger CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   USE movieRanger;
   ```

3. **Create Users Table**
   ```sql
   CREATE TABLE IF NOT EXISTS users (
     id INT AUTO_INCREMENT PRIMARY KEY,
     username VARCHAR(50) NOT NULL UNIQUE,
     fullName VARCHAR(100) NOT NULL,
     email VARCHAR(100) NOT NULL UNIQUE,
     password VARCHAR(255) NOT NULL,
     createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   );
   ```

4. **Exit MySQL**
   ```sql
   EXIT;
   ```

### Option B: Using GUI Tool (Easier)

**Install MySQL Workbench:**
- Download: https://dev.mysql.com/downloads/workbench/
- Open and connect to local MySQL
- Open SQL Editor
- Copy-paste contents from `database-setup.sql`
- Execute the script

**Or use DBeaver (Free & Powerful):**
- Download: https://dbeaver.io/download/
- Create new MySQL connection (localhost, port 3306)
- Execute `database-setup.sql`

---

## 🔗 Step 4: Configure Environment Variables

The `.env` file is already configured with default local settings:

```env
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=movieRanger
MYSQL_PORT=3306
```

**If you set a MySQL password during installation:**

Edit `.env` file:
```env
MYSQL_PASSWORD=your-password-here
```

---

## 🧪 Step 5: Test the Connection

1. **Open Terminal/PowerShell in the project**

2. **Run the test script**
   ```bash
   node test-db.js
   ```

   **Expected output:**
   ```
   ✅ MySQL Connected Successfully!
   📊 Users in database: 0
   ```

   **If you see this, MySQL is working! ✨**

---

## 🚀 Step 6: Run the Application

```bash
npm install
npm run dev
```

The app will start on `http://localhost:3000`

**The server automatically initializes the database on startup:**
```
✅ MySQL database and tables initialized
```

---

## 🐛 Troubleshooting

### Error: "connect ECONNREFUSED 127.0.0.1:3306"

**Solution:** MySQL service is not running

```bash
# Start MySQL service (Windows)
net start MySQL80
```

Or in Services (Search "Services" in Windows):
- Find `MySQL80` (or your MySQL version)
- Right-click → Start

---

### Error: "Access denied for user 'root'@'localhost'"

**Solution 1:** Check your password in `.env`
```env
MYSQL_PASSWORD=your-actual-password
```

**Solution 2:** Reset MySQL password
```bash
mysql -u root -p
ALTER USER 'root'@'localhost' IDENTIFIED BY '';
FLUSH PRIVILEGES;
EXIT;
```

---

### Error: "Can't connect to MySQL server on 'localhost'"

**Solutions in order:**
1. Verify MySQL is installed: `mysql --version`
2. Start MySQL service: `net start MySQL80`
3. Check if listening on port 3306: `netstat -an | findstr 3306`
4. Reinstall MySQL if needed

---

### Error: "Unknown database 'movieRanger'"

**Solution:** Create the database
```bash
mysql -u root -p < database-setup.sql
```

---

## 📊 Useful MySQL Commands

**Connect to MySQL:**
```bash
mysql -u root -p
```

**View all databases:**
```sql
SHOW DATABASES;
```

**Use movieRanger database:**
```sql
USE movieRanger;
```

**See all tables:**
```sql
SHOW TABLES;
```

**View users table:**
```sql
SELECT * FROM users;
```

**Reset database (WARNING: Deletes all data):**
```sql
DROP DATABASE movieRanger;
CREATE DATABASE movieRanger CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE movieRanger;
-- Then run the CREATE TABLE commands again
```

---

## ✨ Success Checklist

- ✅ MySQL installed (`mysql --version` works)
- ✅ MySQL service running (`net start MySQL80` successful)
- ✅ Database created (`movieRanger` exists)
- ✅ Table created (users table exists)
- ✅ Connection test passes (`node test-db.js` successful)
- ✅ `.env` file configured correctly
- ✅ Application starts (`npm run dev` successful)

---

## 🎯 Next Steps

1. **Configure Gmail for OTP** (Optional but recommended):
   - Enable 2-Step Verification: https://myaccount.google.com/security
   - Generate App Password: https://myaccount.google.com/apppasswords
   - Add to `.env`:
     ```env
     GMAIL_USER=your-email@gmail.com
     GMAIL_PASS=your-16-char-password
     ```

2. **Start developing:**
   ```bash
   npm run dev
   ```

3. **Test authentication:**
   - Go to http://localhost:3000/login
   - Sign up and verify the flow works

---

## 📞 Need Help?

If you encounter issues:

1. Check MySQL is running: `mysql -u root -p`
2. Verify database exists: `SHOW DATABASES;`
3. Check tables: `USE movieRanger; SHOW TABLES;`
4. Review error logs: Check console output in terminal
5. Reset everything and start fresh if needed

---

**Happy Coding! 🎬✨**
