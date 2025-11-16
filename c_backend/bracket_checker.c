#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define MAX_SIZE 100

// Stack implementation
typedef struct {
    char data[MAX_SIZE];
    int top;
} Stack;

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

// Check if brackets are matching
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

int checkBrackets(const char *sequence) {
    Stack stack;
    initStack(&stack);
    
    for (int i = 0; sequence[i] != '\0'; i++) {
        char ch = sequence[i];
        
        if (isOpeningBracket(ch)) {
            push(&stack, ch);
        } else if (isClosingBracket(ch)) {
            if (isEmpty(&stack)) {
                return 0; // Invalid
            }
            char top = pop(&stack);
            if (!isMatchingPair(top, ch)) {
                return 0; // Invalid
            }
        }
    }
    
    return isEmpty(&stack) ? 1 : 0; // Valid if stack is empty
}

int main(int argc, char *argv[]) {
    if (argc < 2) {
        printf("invalid\n");
        return 1;
    }
    
    const char *sequence = argv[1];
    int result = checkBrackets(sequence);
    
    printf("%s\n", result ? "valid" : "invalid");
    
    return 0;
}
