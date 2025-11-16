#include <stdio.h>
#include <stdlib.h>

#define MAX_SIZE 100

// Queue implementation
typedef struct {
    int data[MAX_SIZE];
    int front;
    int rear;
    int size;
} Queue;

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

void printQueue(Queue *q) {
    printf("[");
    for (int i = 0; i < q->size; i++) {
        int index = (q->front + i) % MAX_SIZE;
        printf("%d", q->data[index]);
        if (i < q->size - 1) printf(",");
    }
    printf("]\n");
}

int main(int argc, char *argv[]) {
    Queue q;
    initQueue(&q);
    
    if (argc > 1) {
        int count = atoi(argv[1]);
        for (int i = 1; i <= count; i++) {
            enqueue(&q, i);
        }
    }
    
    printQueue(&q);
    
    return 0;
}
