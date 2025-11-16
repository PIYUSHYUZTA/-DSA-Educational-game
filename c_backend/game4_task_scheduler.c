// Game 4: Task Scheduler
// DSA: Priority Queue (using array-based implementation)

#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

#define MAX_TASKS 50

// Task structure
typedef struct {
    int id;
    char name[50];
    int priority; // 1=LOW, 2=MEDIUM, 3=HIGH
    int duration;
} Task;

// Priority Queue structure
typedef struct {
    Task tasks[MAX_TASKS];
    int size;
} PriorityQueue;

// Priority Queue operations
void initPriorityQueue(PriorityQueue *pq) {
    pq->size = 0;
}

void swap(Task *a, Task *b) {
    Task temp = *a;
    *a = *b;
    *b = temp;
}

// Insert task maintaining priority order (higher priority first)
void enqueue(PriorityQueue *pq, Task task) {
    if (pq->size < MAX_TASKS) {
        pq->tasks[pq->size] = task;
        
        // Bubble up based on priority
        int i = pq->size;
        while (i > 0 && pq->tasks[i].priority > pq->tasks[i-1].priority) {
            swap(&pq->tasks[i], &pq->tasks[i-1]);
            i--;
        }
        
        pq->size++;
    }
}

// Remove highest priority task
Task dequeue(PriorityQueue *pq) {
    Task task = {-1, "", 0, 0};
    if (pq->size > 0) {
        task = pq->tasks[0];
        
        // Shift remaining tasks
        for (int i = 0; i < pq->size - 1; i++) {
            pq->tasks[i] = pq->tasks[i + 1];
        }
        
        pq->size--;
    }
    return task;
}

// Generate random tasks
void generateTasks(PriorityQueue *pq, int count) {
    const char *taskNames[] = {
        "Process Order", "Update Database", "Send Email", 
        "Generate Report", "Backup Data", "Review Code",
        "Fix Bug", "Deploy Update", "Test Feature", "Write Documentation"
    };
    
    for (int i = 0; i < count; i++) {
        Task task;
        task.id = i + 1;
        strcpy(task.name, taskNames[rand() % 10]);
        task.priority = (rand() % 3) + 1; // 1-3
        task.duration = (rand() % 30) + 10; // 10-40 seconds
        
        enqueue(pq, task);
    }
}

// Print queue as JSON
void printQueueJSON(PriorityQueue *pq) {
    printf("[");
    for (int i = 0; i < pq->size; i++) {
        const char *priorityStr = (pq->tasks[i].priority == 3) ? "HIGH" :
                                  (pq->tasks[i].priority == 2) ? "MEDIUM" : "LOW";
        
        printf("{\"id\": %d, \"name\": \"%s\", \"priority\": \"%s\", \"duration\": %d}",
               pq->tasks[i].id, pq->tasks[i].name, priorityStr, pq->tasks[i].duration);
        
        if (i < pq->size - 1) printf(",");
    }
    printf("]");
}

// Global queues
PriorityQueue playerQueue;
PriorityQueue aiQueue;
int tasksCompleted = 0;
int totalScore = 0;

int main(int argc, char *argv[]) {
    srand(time(NULL));
    
    if (argc < 2) {
        printf("{\"error\": \"No command provided\"}\n");
        return 1;
    }
    
    if (strcmp(argv[1], "init") == 0) {
        initPriorityQueue(&playerQueue);
        initPriorityQueue(&aiQueue);
        
        int count = (argc >= 3) ? atoi(argv[2]) : 10;
        generateTasks(&playerQueue, count);
        generateTasks(&aiQueue, count);
        
        printf("{\"playerQueue\": ");
        printQueueJSON(&playerQueue);
        printf(", \"aiQueue\": ");
        printQueueJSON(&aiQueue);
        printf(", \"tasksCompleted\": 0, \"score\": 0}\n");
        
    } else if (strcmp(argv[1], "complete") == 0) {
        if (playerQueue.size > 0) {
            Task task = dequeue(&playerQueue);
            tasksCompleted++;
            
            // Score based on priority
            int points = task.priority * 10;
            totalScore += points;
            
            printf("{\"completed\": {\"id\": %d, \"name\": \"%s\", \"points\": %d}, ",
                   task.id, task.name, points);
            printf("\"playerQueue\": ");
            printQueueJSON(&playerQueue);
            printf(", \"tasksCompleted\": %d, \"score\": %d, \"remaining\": %d}\n",
                   tasksCompleted, totalScore, playerQueue.size);
        } else {
            printf("{\"error\": \"No tasks remaining\"}\n");
        }
        
    } else if (strcmp(argv[1], "peek") == 0) {
        if (playerQueue.size > 0) {
            Task task = playerQueue.tasks[0];
            const char *priorityStr = (task.priority == 3) ? "HIGH" :
                                      (task.priority == 2) ? "MEDIUM" : "LOW";
            
            printf("{\"nextTask\": {\"id\": %d, \"name\": \"%s\", \"priority\": \"%s\", \"duration\": %d}, \"queueSize\": %d}\n",
                   task.id, task.name, priorityStr, task.duration, playerQueue.size);
        } else {
            printf("{\"nextTask\": null, \"queueSize\": 0}\n");
        }
        
    } else if (strcmp(argv[1], "status") == 0) {
        printf("{\"playerQueue\": ");
        printQueueJSON(&playerQueue);
        printf(", \"queueSize\": %d, \"tasksCompleted\": %d, \"score\": %d}\n",
               playerQueue.size, tasksCompleted, totalScore);
        
    } else {
        printf("{\"error\": \"Invalid command\"}\n");
        return 1;
    }
    
    return 0;
}
