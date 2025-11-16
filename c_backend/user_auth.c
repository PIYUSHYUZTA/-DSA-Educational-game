#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_USERS 100
#define MAX_LENGTH 50

// User structure
typedef struct {
    char username[MAX_LENGTH];
    char password[MAX_LENGTH];
} User;

// ============================================
// READ USERS FROM FILE
// ============================================
int readUsersFromFile(User users[], const char *filename) {
    FILE *file = fopen(filename, "r");
    int count = 0;
    
    if (file == NULL) {
        printf("File not found. Creating new file...\n");
        return 0;
    }
    
    printf("Reading users from file: %s\n", filename);
    
    // Read each user from file
    while (fscanf(file, "%s %s", users[count].username, users[count].password) == 2) {
        printf("Read user: %s\n", users[count].username);
        count++;
        if (count >= MAX_USERS) break;
    }
    
    fclose(file);
    printf("Total users read: %d\n", count);
    return count;
}

// ============================================
// WRITE USERS TO FILE
// ============================================
int writeUsersToFile(User users[], int count, const char *filename) {
    FILE *file = fopen(filename, "w");
    
    if (file == NULL) {
        printf("Error: Cannot open file for writing\n");
        return 0;
    }
    
    printf("Writing %d users to file: %s\n", count, filename);
    
    // Write each user to file
    for (int i = 0; i < count; i++) {
        fprintf(file, "%s %s\n", users[i].username, users[i].password);
        printf("Wrote user: %s\n", users[i].username);
    }
    
    fclose(file);
    printf("File saved successfully\n");
    return 1;
}

// ============================================
// CHECK LOGIN (READ AND VERIFY)
// ============================================
int checkLogin(const char *username, const char *password, const char *filename) {
    User users[MAX_USERS];
    int count = readUsersFromFile(users, filename);
    
    printf("\nChecking login for: %s\n", username);
    
    // Search for user
    for (int i = 0; i < count; i++) {
        if (strcmp(users[i].username, username) == 0) {
            printf("User found! Checking password...\n");
            
            if (strcmp(users[i].password, password) == 0) {
                printf("Password correct! Login SUCCESS\n");
                return 1; // Login successful
            } else {
                printf("Password incorrect! Login FAILED\n");
                return 0; // Wrong password
            }
        }
    }
    
    printf("User not found! Login FAILED\n");
    return 0; // User not found
}

// ============================================
// REGISTER NEW USER (WRITE TO FILE)
// ============================================
int registerUser(const char *username, const char *password, const char *filename) {
    User users[MAX_USERS];
    int count = readUsersFromFile(users, filename);
    
    printf("\nRegistering new user: %s\n", username);
    
    // Check if username already exists
    for (int i = 0; i < count; i++) {
        if (strcmp(users[i].username, username) == 0) {
            printf("Username already exists! Registration FAILED\n");
            return 0;
        }
    }
    
    // Add new user
    strcpy(users[count].username, username);
    strcpy(users[count].password, password);
    count++;
    
    // Write to file
    if (writeUsersToFile(users, count, filename)) {
        printf("User registered successfully!\n");
        return 1;
    } else {
        printf("Failed to save user\n");
        return 0;
    }
}

// ============================================
// MAIN FUNCTION
// ============================================
int main(int argc, char *argv[]) {
    const char *filename = "data/users.txt";
    
    if (argc < 2) {
        printf("Usage:\n");
        printf("  Login:    %s login <username> <password>\n", argv[0]);
        printf("  Register: %s register <username> <password>\n", argv[0]);
        return 1;
    }
    
    char *command = argv[1];
    
    // LOGIN COMMAND
    if (strcmp(command, "login") == 0) {
        if (argc != 4) {
            printf("Error: Login requires username and password\n");
            return 1;
        }
        
        char *username = argv[2];
        char *password = argv[3];
        
        printf("===========================================\n");
        printf("LOGIN ATTEMPT\n");
        printf("===========================================\n");
        
        int result = checkLogin(username, password, filename);
        
        if (result) {
            printf("\n✓ LOGIN SUCCESS\n");
            printf("Welcome, %s!\n", username);
        } else {
            printf("\n✗ LOGIN FAILED\n");
            printf("Invalid username or password\n");
        }
        
        return result ? 0 : 1;
    }
    
    // REGISTER COMMAND
    else if (strcmp(command, "register") == 0) {
        if (argc != 4) {
            printf("Error: Register requires username and password\n");
            return 1;
        }
        
        char *username = argv[2];
        char *password = argv[3];
        
        printf("===========================================\n");
        printf("REGISTRATION ATTEMPT\n");
        printf("===========================================\n");
        
        int result = registerUser(username, password, filename);
        
        if (result) {
            printf("\n✓ REGISTRATION SUCCESS\n");
            printf("User %s created!\n", username);
        } else {
            printf("\n✗ REGISTRATION FAILED\n");
        }
        
        return result ? 0 : 1;
    }
    
    else {
        printf("Unknown command: %s\n", command);
        printf("Use 'login' or 'register'\n");
        return 1;
    }
}
