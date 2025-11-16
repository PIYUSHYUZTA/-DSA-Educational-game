// Game 6: Customer Priority Handler
// DSA: Stack (for VIP - LIFO) + Queue (for Regular - FIFO)

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define MAX_SIZE 50

// Customer structure
typedef struct {
    int id;
    char type; // 'V' = VIP, 'R' = Regular
    int waitTime;
} Customer;

// Stack for VIP customers (LIFO)
typedef struct {
    Customer customers[MAX_SIZE];
    int top;
} Stack;

// Queue for Regular customers (FIFO)
typedef struct {
    Customer customers[MAX_SIZE];
    int front;
    int rear;
    int size;
} Queue;

// Stack operations
void initStack(Stack *s) {
    s->top = -1;
}

int isStackEmpty(Stack *s) {
    return s->top == -1;
}

void pushStack(Stack *s, Customer c) {
    if (s->top < MAX_SIZE - 1) {
        s->customers[++s->top] = c;
    }
}

Customer popStack(Stack *s) {
    Customer c = {-1, 'N', 0};
    if (!isStackEmpty(s)) {
        c = s->customers[s->top--];
    }
    return c;
}

// Queue operations
void initQueue(Queue *q) {
    q->front = 0;
    q->rear = -1;
    q->size = 0;
}

int isQueueEmpty(Queue *q) {
    return q->size == 0;
}

void enqueue(Queue *q, Customer c) {
    if (q->size < MAX_SIZE) {
        q->rear = (q->rear + 1) % MAX_SIZE;
        q->customers[q->rear] = c;
        q->size++;
    }
}

Customer dequeue(Queue *q) {
    Customer c = {-1, 'N', 0};
    if (!isQueueEmpty(q)) {
        c = q->customers[q->front];
        q->front = (q->front + 1) % MAX_SIZE;
        q->size--;
    }
    return c;
}

// Print stack as JSON
void printStackJSON(Stack *s) {
    printf("[");
    for (int i = s->top; i >= 0; i--) {
        printf("{\"id\": %d, \"type\": \"VIP\", \"waitTime\": %d}",
               s->customers[i].id, s->customers[i].waitTime);
        if (i > 0) printf(",");
    }
    printf("]");
}

// Print queue as JSON
void printQueueJSON(Queue *q) {
    printf("[");
    for (int i = 0; i < q->size; i++) {
        int index = (q->front + i) % MAX_SIZE;
        printf("{\"id\": %d, \"type\": \"Regular\", \"waitTime\": %d}",
               q->customers[index].id, q->customers[index].waitTime);
        if (i < q->size - 1) printf(",");
    }
    printf("]");
}

// Global data
Stack vipStack;
Queue regularQueue;
int customersServed = 0;
int satisfactionScore = 100;

// Generate random customers
void generateCustomers(int count) {
    for (int i = 1; i <= count; i++) {
        Customer c;
        c.id = i;
        c.waitTime = 0;
        
        // 30% chance of VIP
        if (rand() % 100 < 30) {
            c.type = 'V';
            pushStack(&vipStack, c);
        } else {
            c.type = 'R';
            enqueue(&regularQueue, c);
        }
    }
}

int main(int argc, char *argv[]) {
    srand(time(NULL));
    
    if (argc < 2) {
        printf("{\"error\": \"No command provided\"}\n");
        return 1;
    }
    
    if (strcmp(argv[1], "init") == 0) {
        initStack(&vipStack);
        initQueue(&regularQueue);
        customersServed = 0;
        satisfactionScore = 100;
        
        int count = (argc >= 3) ? atoi(argv[2]) : 15;
        generateCustomers(count);
        
        printf("{\"vipStack\": ");
        printStackJSON(&vipStack);
        printf(", \"regularQueue\": ");
        printQueueJSON(&regularQueue);
        printf(", \"customersServed\": 0, \"satisfaction\": 100}\n");
        
    } else if (strcmp(argv[1], "serve") == 0) {
        Customer served = {-1, 'N', 0};
        int points = 0;
        
        // Always serve VIP first (Stack - LIFO)
        if (!isStackEmpty(&vipStack)) {
            served = popStack(&vipStack);
            points = 20; // VIP gives more points
            satisfactionScore += 5; // VIPs increase satisfaction
        } 
        // Then serve regular customers (Queue - FIFO)
        else if (!isQueueEmpty(&regularQueue)) {
            served = dequeue(&regularQueue);
            points = 10;
            satisfactionScore += 2;
        }
        
        if (served.id != -1) {
            customersServed++;
            
            // Decrease satisfaction if customers wait too long
            if (!isStackEmpty(&vipStack) || !isQueueEmpty(&regularQueue)) {
                satisfactionScore -= 1;
            }
            
            if (satisfactionScore > 100) satisfactionScore = 100;
            if (satisfactionScore < 0) satisfactionScore = 0;
            
            printf("{\"served\": {\"id\": %d, \"type\": \"%s\", \"points\": %d}, ",
                   served.id, served.type == 'V' ? "VIP" : "Regular", points);
            printf("\"vipStack\": ");
            printStackJSON(&vipStack);
            printf(", \"regularQueue\": ");
            printQueueJSON(&regularQueue);
            printf(", \"customersServed\": %d, \"satisfaction\": %d, \"vipCount\": %d, \"regularCount\": %d}\n",
                   customersServed, satisfactionScore, vipStack.top + 1, regularQueue.size);
        } else {
            printf("{\"error\": \"No customers to serve\"}\n");
        }
        
    } else if (strcmp(argv[1], "status") == 0) {
        printf("{\"vipStack\": ");
        printStackJSON(&vipStack);
        printf(", \"regularQueue\": ");
        printQueueJSON(&regularQueue);
        printf(", \"customersServed\": %d, \"satisfaction\": %d, \"vipCount\": %d, \"regularCount\": %d}\n",
               customersServed, satisfactionScore, vipStack.top + 1, regularQueue.size);
        
    } else {
        printf("{\"error\": \"Invalid command\"}\n");
        return 1;
    }
    
    return 0;
}
