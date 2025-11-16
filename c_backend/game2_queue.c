// Game 2: Bank Queue Management
// DSA: Queue (FIFO - First In First Out)

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define MAX_SIZE 100

// Queue Structure
typedef struct {
    int data[MAX_SIZE];
    int front;
    int rear;
    int size;
} Queue;

// Queue Operations
void initQueue(Queue *q) {
    q->front = 0;
    q->rear = -1;
    q->size = 0;
}

int isEmpty(Queue *q) {
    return q->size == 0;
}

int isFull(Queue *q) {
    return q->size == MAX_SIZE;
}

void enqueue(Queue *q, int value) {
    if (!isFull(q)) {
        q->rear = (q->rear + 1) % MAX_SIZE;
        q->data[q->rear] = value;
        q->size++;
    }
}

int dequeue(Queue *q) {
    if (!isEmpty(q)) {
        int value = q->data[q->front];
        q->front = (q->front + 1) % MAX_SIZE;
        q->size--;
        return value;
    }
    return -1;
}

int peek(Queue *q) {
    if (!isEmpty(q)) {
        return q->data[q->front];
    }
    return -1;
}

// Print queue as JSON array
void printQueueJSON(Queue *q) {
    printf("[");
    for (int i = 0; i < q->size; i++) {
        int index = (q->front + i) % MAX_SIZE;
        printf("%d", q->data[index]);
        if (i < q->size - 1) printf(",");
    }
    printf("]");
}

// Global queue for the game
Queue playerQueue;
Queue aiQueue;
int customersServed = 0;

int main(int argc, char *argv[]) {
    srand(time(NULL));
    
    if (argc < 2) {
        printf("{\"error\": \"No command provided\"}\n");
        return 1;
    }
    
    if (strcmp(argv[1], "init") == 0) {
        // Initialize game with customers
        initQueue(&playerQueue);
        initQueue(&aiQueue);
        
        int numCustomers = (argc >= 3) ? atoi(argv[2]) : 10;
        
        // Add customers to both queues
        for (int i = 1; i <= numCustomers; i++) {
            enqueue(&playerQueue, i);
            enqueue(&aiQueue, i);
        }
        
        printf("{\"playerQueue\": ");
        printQueueJSON(&playerQueue);
        printf(", \"aiQueue\": ");
        printQueueJSON(&aiQueue);
        printf(", \"customersServed\": 0}\n");
        
    } else if (strcmp(argv[1], "serve") == 0) {
        // Serve next customer (dequeue)
        if (!isEmpty(&playerQueue)) {
            int customer = dequeue(&playerQueue);
            customersServed++;
            
            printf("{\"served\": %d, \"playerQueue\": ", customer);
            printQueueJSON(&playerQueue);
            printf(", \"customersServed\": %d, \"remaining\": %d}\n", 
                   customersServed, playerQueue.size);
        } else {
            printf("{\"error\": \"Queue is empty\"}\n");
        }
        
    } else if (strcmp(argv[1], "peek") == 0) {
        // Peek at next customer
        int next = peek(&playerQueue);
        printf("{\"nextCustomer\": %d, \"queueSize\": %d}\n", next, playerQueue.size);
        
    } else if (strcmp(argv[1], "status") == 0) {
        // Get current status
        printf("{\"playerQueue\": ");
        printQueueJSON(&playerQueue);
        printf(", \"queueSize\": %d, \"customersServed\": %d}\n", 
               playerQueue.size, customersServed);
        
    } else {
        printf("{\"error\": \"Invalid command\"}\n");
        return 1;
    }
    
    return 0;
}
