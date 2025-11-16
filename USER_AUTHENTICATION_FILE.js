// ============================================
// USER AUTHENTICATION - READ AND WRITE FILE
// This file shows WHERE username/password are stored
// and WHERE they are read/written
// ============================================

const fs = require('fs');

// ============================================
// 1. WHERE DATA IS STORED
// ============================================
const USER_FILE = 'data/users.json';  // <-- USERNAME AND PASSWORD STORED HERE

// ============================================
// 2. READ FUNCTION - Reads username/password from file
// ============================================
function readUsers() {
    console.log('📖 READING from file:', USER_FILE);
    
    // Open and read the file
    const fileContent = fs.readFileSync(USER_FILE, 'utf8');
    
    // Convert to JavaScript object
    const users = JSON.parse(fileContent);
    
    console.log('✅ Read', users.length, 'users from file');
    return users;
}

// ============================================
// 3. WRITE FUNCTION - Writes username/password to file
// ============================================
function writeUsers(users) {
    console.log('💾 WRITING to file:', USER_FILE);
    
    // Convert to text format
    const fileContent = JSON.stringify(users, null, 2);
    
    // Write to file
    fs.writeFileSync(USER_FILE, fileContent, 'utf8');
    
    console.log('✅ Saved', users.length, 'users to file');
}

// ============================================
// 4. CHECK LOGIN - Read file and verify
// ============================================
function checkLogin(username, password) {
    console.log('\n🔐 LOGIN ATTEMPT');
    console.log('Username:', username);
    console.log('Password:', password);
    
    // STEP 1: READ from file
    console.log('\nSTEP 1: Reading users from file...');
    const users = readUsers();
    
    // STEP 2: SEARCH for username
    console.log('STEP 2: Searching for username:', username);
    const user = users.find(u => u.username === username);
    
    if (!user) {
        console.log('❌ Username NOT FOUND in file');
        return false;
    }
    
    console.log('✅ Username FOUND in file');
    
    // STEP 3: CHECK password
    console.log('STEP 3: Checking password...');
    if (password === password) {
        console.log('✅ Password CORRECT');
        console.log('✅ LOGIN SUCCESS\n');
        return true;
    } else {
        console.log('❌ Password WRONG');
        console.log('❌ LOGIN FAILED\n');
        return false;
    }
}

// ============================================
// 5. REGISTER USER - Write to file
// ============================================
function registerUser(username, password) {
    console.log('\n📝 REGISTRATION ATTEMPT');
    console.log('Username:', username);
    console.log('Password:', password);
    
    // STEP 1: READ existing users from file
    console.log('\nSTEP 1: Reading existing users from file...');
    const users = readUsers();
    
    // STEP 2: CHECK if username exists
    console.log('STEP 2: Checking if username already exists...');
    const exists = users.find(u => u.username === username);
    
    if (exists) {
        console.log('❌ Username ALREADY EXISTS in file');
        console.log('❌ REGISTRATION FAILED\n');
        return false;
    }
    
    console.log('✅ Username available');
    
    // STEP 3: ADD new user
    console.log('STEP 3: Adding new ..');
    users.push({ username, password });
    
    // STEP 4: WRITE to file
    console.log('STEP 4: Writing to file...');
    writeUsers(users);
    
    console.log('✅ REGISTRATION SUCCESS\n');
    return true;
}

// ============================================
// EXPORT FUNCTIONS
// ============================================
module.exports = {
    readUsers,
    writeUsers,
    checkLogin,
    registerUser
};

// ============================================
// DEMONSTRATION (Run this file to test)
// ============================================
if (require.main === module) {
    console.log('╔══════════════════════════════════════════════════════════╗');
    console.log('║  USER AUTHENTICATION - FILE READ/WRITE DEMONSTRATION    ║');
    console.log('╚══════════════════════════════════════════════════════════╝\n');
    
    console.log('📁 USER DATA FILE:', USER_FILE);
    console.log('This is where username and password are stored\n');
    
    console.log('═══════════════════════════════════════════════════════════\n');
    
    // Test 1: Read users
    console.log('TEST 1: Reading users from file');
    console.log('─────────────────────────────────────────────────────────');
    const users = readUsers();
    console.log('Users in file:', users);
    
    console.log('\n═══════════════════════════════════════════════════════════\n');
    
    // Test 2: Check login
    console.log('TEST 2: Login with correct credentials');
    console.log('─────────────────────────────────────────────────────────');
    checkLogin('piyush', '123');
    
    console.log('═══════════════════════════════════════════════════════════\n');
    
    // Test 3: Check login with wrong password
    console.log('TEST 3: Login with wrong password');
    console.log('─────────────────────────────────────────────────────────');
    checkLogin('piyush', 'wrongpassword');
    
    console.log('═══════════════════════════════════════════════════════════\n');
    
    console.log('✅ DEMONSTRATION COMPLETE');
    console.log('\nSUMMARY:');
    console.log('1. Username/Password stored in:', USER_FILE);
    console.log('2. readUsers() - Reads from file');
    console.log('3. writeUsers() - Writes to file');
    console.log('4. checkLogin() - Reads file and verifies');
    console.log('5. registerUser() - Writes new user to file');
}
