// Game 1: Stack Bracket Matching
// DSA: Stack (LIFO - Last In First Out)

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define MAX_SIZE 100

// Stack Structure
typedef struct {
    char data[MAX_SIZE];
    int top;
} Stack;

// Stack Operations
void initStack(Stack *s) {
    s->top = -1;
}

int isEmpty(Stack *s) {
    return s->top == -1;
}

int isFull(Stack *s) {
    return s->top == MAX_SIZE - 1;
}

void push(Stack *s, char value) {
    if (!isFull(s)) {
        s->data[++s->top] = value;
    }
}

char pop(Stack *s) {
    if (!isEmpty(s)) {
        return s->data[s->top--];
    }
    return '\0';
}

char peek(Stack *s) {
    if (!isEmpty(s)) {
        return s->data[s->top];
    }
    return '\0';
}

// Check if brackets match
int isMatchingPair(char open, char close) {
    return (open == '(' && close == ')') ||
           (open == '[' && close == ']') ||
           (open == '{' && close == '}');
}

int isOpeningBracket(char ch) {
    return ch == '(' || ch == '[' || ch == '{';
}

int isClosingBracket(char ch) {
    return ch == ')' || ch == ']' || ch == '}';
}

// Validate bracket sequence using Stack
int validateBrackets(const char *sequence) {
    Stack stack;
    initStack(&stack);
    
    for (int i = 0; sequence[i] != '\0'; i++) {
        char ch = sequence[i];
        
        if (isOpeningBracket(ch)) {
            push(&stack, ch);
        } else if (isClosingBracket(ch)) {
            if (isEmpty(&stack)) {
                return 0; // Invalid - no matching opening bracket
            }
            char top = pop(&stack);
            if (!isMatchingPair(top, ch)) {
                return 0; // Invalid - brackets don't match
            }
        }
    }
    
    return isEmpty(&stack) ? 1 : 0; // Valid only if stack is empty
}

// Generate random bracket sequence
void generateSequence(char *output, int makeValid) {
    const char *brackets[] = {"()", "[]", "{}"};
    int length = (rand() % 3) + 2; // 2-4 pairs
    
    if (makeValid) {
        // Generate valid sequence
        Stack stack;
        initStack(&stack);
        int pos = 0;
        
        for (int i = 0; i < length; i++) {
            int type = rand() % 3;
            output[pos++] = brackets[type][0]; // Opening
            push(&stack, type);
        }
        
        while (!isEmpty(&stack)) {
            int type = pop(&stack);
            output[pos++] = brackets[type][1]; // Closing
        }
        output[pos] = '\0';
    } else {
        // Generate invalid sequence
        int pos = 0;
        for (int i = 0; i < length; i++) {
            int type = rand() % 3;
            output[pos++] = brackets[type][rand() % 2]; // Random open/close
        }
        output[pos] = '\0';
    }
}

int main(int argc, char *argv[]) {
    srand(time(NULL));
    
    if (argc < 2) {
        printf("{\"error\": \"No command provided\"}\n");
        return 1;
    }
    
    if (strcmp(argv[1], "generate") == 0) {
        // Generate a random sequence
        char sequence[MAX_SIZE];
        int makeValid = rand() % 2; // 50% chance of valid
        generateSequence(sequence, makeValid);
        printf("{\"sequence\": \"%s\", \"isValid\": %d}\n", sequence, makeValid);
        
    } else if (strcmp(argv[1], "check") == 0 && argc >= 3) {
        // Check if sequence is valid
        const char *sequence = argv[2];
        int isValid = validateBrackets(sequence);
        printf("{\"isValid\": %d}\n", isValid);
        
    } else {
        printf("{\"error\": \"Invalid command\"}\n");
        return 1;
    }
    
    return 0;
}
