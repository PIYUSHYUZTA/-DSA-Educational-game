// Game 3: File Organizer
// DSA: Stack (for undo operations) + File Handling

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define MAX_FILES 20
#define MAX_NAME 50
#define MAX_STACK 100

// File structure
typedef struct {
    char name[MAX_NAME];
    char extension[10];
} File;

// Stack for undo operations
typedef struct {
    int fromIndex;
    int toIndex;
} Move;

typedef struct {
    Move moves[MAX_STACK];
    int top;
} UndoStack;

// File array
File files[MAX_FILES];
int fileCount = 0;

// Undo stack
UndoStack undoStack;

// Stack operations
void initUndoStack() {
    undoStack.top = -1;
}

void pushMove(int from, int to) {
    if (undoStack.top < MAX_STACK - 1) {
        undoStack.top++;
        undoStack.moves[undoStack.top].fromIndex = from;
        undoStack.moves[undoStack.top].toIndex = to;
    }
}

Move popMove() {
    Move m = {-1, -1};
    if (undoStack.top >= 0) {
        m = undoStack.moves[undoStack.top];
        undoStack.top--;
    }
    return m;
}

// File operations
void generateRandomFiles(int count) {
    const char *names[] = {"document", "photo", "video", "music", "report", "data", "image", "text"};
    const char *extensions[] = {".txt", ".jpg", ".pdf", ".mp3", ".doc", ".png"};
    
    fileCount = count;
    for (int i = 0; i < count; i++) {
        sprintf(files[i].name, "%s%d", names[rand() % 8], i + 1);
        strcpy(files[i].extension, extensions[rand() % 6]);
    }
}

void moveFile(int from, int to) {
    if (from >= 0 && from < fileCount && to >= 0 && to < fileCount) {
        File temp = files[from];
        
        // Shift files
        if (from < to) {
            for (int i = from; i < to; i++) {
                files[i] = files[i + 1];
            }
        } else {
            for (int i = from; i > to; i--) {
                files[i] = files[i - 1];
            }
        }
        
        files[to] = temp;
        pushMove(from, to);
    }
}

void undoMove() {
    Move m = popMove();
    if (m.fromIndex != -1) {
        // Reverse the move
        moveFile(m.toIndex, m.fromIndex);
        undoStack.top--; // Remove the undo we just added
    }
}

void printFilesJSON() {
    printf("[");
    for (int i = 0; i < fileCount; i++) {
        printf("{\"name\": \"%s\", \"extension\": \"%s\"}", 
               files[i].name, files[i].extension);
        if (i < fileCount - 1) printf(",");
    }
    printf("]");
}

int isOrganized() {
    for (int i = 1; i < fileCount; i++) {
        if (strcmp(files[i-1].extension, files[i].extension) > 0) {
            return 0;
        }
    }
    return 1;
}

// File handling - save/load game state
void saveGameState(const char *filename) {
    FILE *fp = fopen(filename, "w");
    if (fp) {
        fprintf(fp, "%d\n", fileCount);
        for (int i = 0; i < fileCount; i++) {
            fprintf(fp, "%s %s\n", files[i].name, files[i].extension);
        }
        fclose(fp);
    }
}

void loadGameState(const char *filename) {
    FILE *fp = fopen(filename, "r");
    if (fp) {
        fscanf(fp, "%d", &fileCount);
        for (int i = 0; i < fileCount; i++) {
            fscanf(fp, "%s %s", files[i].name, files[i].extension);
        }
        fclose(fp);
    }
}

int main(int argc, char *argv[]) {
    srand(time(NULL));
    initUndoStack();
    
    if (argc < 2) {
        printf("{\"error\": \"No command provided\"}\n");
        return 1;
    }
    
    if (strcmp(argv[1], "init") == 0) {
        int count = (argc >= 3) ? atoi(argv[2]) : 8;
        generateRandomFiles(count);
        saveGameState("data/game3_state.txt");
        
        printf("{\"files\": ");
        printFilesJSON();
        printf(", \"isOrganized\": %d}\n", isOrganized());
        
    } else if (strcmp(argv[1], "move") == 0 && argc >= 4) {
        loadGameState("data/game3_state.txt");
        int from = atoi(argv[2]);
        int to = atoi(argv[3]);
        moveFile(from, to);
        saveGameState("data/game3_state.txt");
        
        printf("{\"files\": ");
        printFilesJSON();
        printf(", \"isOrganized\": %d}\n", isOrganized());
        
    } else if (strcmp(argv[1], "undo") == 0) {
        loadGameState("data/game3_state.txt");
        undoMove();
        saveGameState("data/game3_state.txt");
        
        printf("{\"files\": ");
        printFilesJSON();
        printf(", \"isOrganized\": %d}\n", isOrganized());
        
    } else if (strcmp(argv[1], "status") == 0) {
        loadGameState("data/game3_state.txt");
        
        printf("{\"files\": ");
        printFilesJSON();
        printf(", \"isOrganized\": %d, \"fileCount\": %d}\n", isOrganized(), fileCount);
        
    } else {
        printf("{\"error\": \"Invalid command\"}\n");
        return 1;
    }
    
    return 0;
}
