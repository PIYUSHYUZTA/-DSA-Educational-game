// Game 5: Text Editor with Undo/Redo
// DSA: Two Stacks (one for undo, one for redo)

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define MAX_SIZE 1000
#define MAX_TEXT 500

// Operation structure
typedef struct {
    char type; // 'a' = add, 'd' = delete
    char character;
    int position;
} Operation;

// Stack structure
typedef struct {
    Operation operations[MAX_SIZE];
    int top;
} Stack;

// Text buffer
char textBuffer[MAX_TEXT];
int textLength = 0;

// Undo and Redo stacks
Stack undoStack;
Stack redoStack;

// Stack operations
void initStack(Stack *s) {
    s->top = -1;
}

int isEmpty(Stack *s) {
    return s->top == -1;
}

void push(Stack *s, Operation op) {
    if (s->top < MAX_SIZE - 1) {
        s->operations[++s->top] = op;
    }
}

Operation pop(Stack *s) {
    Operation op = {'n', '\0', -1};
    if (!isEmpty(s)) {
        op = s->operations[s->top--];
    }
    return op;
}

// Text operations
void addCharacter(char ch, int pos) {
    if (textLength < MAX_TEXT - 1 && pos >= 0 && pos <= textLength) {
        // Shift characters to make space
        for (int i = textLength; i > pos; i--) {
            textBuffer[i] = textBuffer[i-1];
        }
        textBuffer[pos] = ch;
        textLength++;
        textBuffer[textLength] = '\0';
        
        // Push to undo stack
        Operation op = {'a', ch, pos};
        push(&undoStack, op);
        
        // Clear redo stack
        initStack(&redoStack);
    }
}

void deleteCharacter(int pos) {
    if (pos >= 0 && pos < textLength) {
        char deletedChar = textBuffer[pos];
        
        // Shift characters
        for (int i = pos; i < textLength - 1; i++) {
            textBuffer[i] = textBuffer[i+1];
        }
        textLength--;
        textBuffer[textLength] = '\0';
        
        // Push to undo stack
        Operation op = {'d', deletedChar, pos};
        push(&undoStack, op);
        
        // Clear redo stack
        initStack(&redoStack);
    }
}

void undo() {
    if (!isEmpty(&undoStack)) {
        Operation op = pop(&undoStack);
        
        if (op.type == 'a') {
            // Undo add = delete
            for (int i = op.position; i < textLength - 1; i++) {
                textBuffer[i] = textBuffer[i+1];
            }
            textLength--;
            textBuffer[textLength] = '\0';
        } else if (op.type == 'd') {
            // Undo delete = add back
            for (int i = textLength; i > op.position; i--) {
                textBuffer[i] = textBuffer[i-1];
            }
            textBuffer[op.position] = op.character;
            textLength++;
            textBuffer[textLength] = '\0';
        }
        
        // Push to redo stack
        push(&redoStack, op);
    }
}

void redo() {
    if (!isEmpty(&redoStack)) {
        Operation op = pop(&redoStack);
        
        if (op.type == 'a') {
            // Redo add
            for (int i = textLength; i > op.position; i--) {
                textBuffer[i] = textBuffer[i-1];
            }
            textBuffer[op.position] = op.character;
            textLength++;
            textBuffer[textLength] = '\0';
        } else if (op.type == 'd') {
            // Redo delete
            for (int i = op.position; i < textLength - 1; i++) {
                textBuffer[i] = textBuffer[i+1];
            }
            textLength--;
            textBuffer[textLength] = '\0';
        }
        
        // Push back to undo stack
        push(&undoStack, op);
    }
}

// Generate target text
void generateTargetText(char *target) {
    const char *words[] = {"hello", "world", "stack", "queue", "data", "structure"};
    strcpy(target, words[rand() % 6]);
}

// File handling - save/load state
void saveState(const char *filename) {
    FILE *fp = fopen(filename, "w");
    if (fp) {
        fprintf(fp, "%s\n", textBuffer);
        fclose(fp);
    }
}

void loadState(const char *filename) {
    FILE *fp = fopen(filename, "r");
    if (fp) {
        fgets(textBuffer, MAX_TEXT, fp);
        textBuffer[strcspn(textBuffer, "\n")] = 0; // Remove newline
        textLength = strlen(textBuffer);
        fclose(fp);
    }
}

int main(int argc, char *argv[]) {
    srand(time(NULL));
    initStack(&undoStack);
    initStack(&redoStack);
    
    if (argc < 2) {
        printf("{\"error\": \"No command provided\"}\n");
        return 1;
    }
    
    if (strcmp(argv[1], "init") == 0) {
        textBuffer[0] = '\0';
        textLength = 0;
        
        char target[MAX_TEXT];
        generateTargetText(target);
        
        saveState("data/game5_state.txt");
        
        printf("{\"currentText\": \"%s\", \"targetText\": \"%s\", \"canUndo\": false, \"canRedo\": false}\n",
               textBuffer, target);
        
    } else if (strcmp(argv[1], "add") == 0 && argc >= 3) {
        loadState("data/game5_state.txt");
        char ch = argv[2][0];
        addCharacter(ch, textLength);
        saveState("data/game5_state.txt");
        
        printf("{\"currentText\": \"%s\", \"canUndo\": %d, \"canRedo\": %d}\n",
               textBuffer, !isEmpty(&undoStack), !isEmpty(&redoStack));
        
    } else if (strcmp(argv[1], "delete") == 0) {
        loadState("data/game5_state.txt");
        if (textLength > 0) {
            deleteCharacter(textLength - 1);
            saveState("data/game5_state.txt");
        }
        
        printf("{\"currentText\": \"%s\", \"canUndo\": %d, \"canRedo\": %d}\n",
               textBuffer, !isEmpty(&undoStack), !isEmpty(&redoStack));
        
    } else if (strcmp(argv[1], "undo") == 0) {
        loadState("data/game5_state.txt");
        undo();
        saveState("data/game5_state.txt");
        
        printf("{\"currentText\": \"%s\", \"canUndo\": %d, \"canRedo\": %d}\n",
               textBuffer, !isEmpty(&undoStack), !isEmpty(&redoStack));
        
    } else if (strcmp(argv[1], "redo") == 0) {
        loadState("data/game5_state.txt");
        redo();
        saveState("data/game5_state.txt");
        
        printf("{\"currentText\": \"%s\", \"canUndo\": %d, \"canRedo\": %d}\n",
               textBuffer, !isEmpty(&undoStack), !isEmpty(&redoStack));
        
    } else if (strcmp(argv[1], "status") == 0) {
        loadState("data/game5_state.txt");
        
        printf("{\"currentText\": \"%s\", \"length\": %d, \"canUndo\": %d, \"canRedo\": %d}\n",
               textBuffer, textLength, !isEmpty(&undoStack), !isEmpty(&redoStack));
        
    } else {
        printf("{\"error\": \"Invalid command\"}\n");
        return 1;
    }
    
    return 0;
}
