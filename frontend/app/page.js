"use client";

import { useState, useMemo } from "react";
import { Plus, Search, Filter, SortAsc, AlertCircle, CheckSquare } from "lucide-react";
import { useTasks } from "../hooks/useTasks";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { Modal } from "../components/ui/Modal";
import { Spinner } from "../components/ui/Spinner";

export default function Dashboard() {
  const { tasks, loading, error, createTask, updateTask, deleteTask } = useTasks();
  
  // State for modals
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State for Search, Filter, Sort
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");

  // Derived state (Statistics)
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status?.toLowerCase() === "completed").length;
    const pending = total - completed;
    return { total, completed, pending };
  }, [tasks]);

  // Derived state (Filtered and Sorted Tasks)
  const processedTasks = useMemo(() => {
    let result = [...tasks];

    // 1. Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) => t.title?.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q)
      );
    }

    // 2. Filter by Status
    if (statusFilter !== "All") {
      result = result.filter((t) => t.status === statusFilter);
    }

    // 3. Filter by Priority
    if (priorityFilter !== "All") {
      result = result.filter((t) => t.priority === priorityFilter);
    }

    // 4. Sort
    result.sort((a, b) => {
      if (sortBy === "Newest") return new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now());
      if (sortBy === "Oldest") return new Date(a.createdAt || Date.now()) - new Date(b.createdAt || Date.now());
      if (sortBy === "Due Date") {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === "Priority") {
        const priorityScore = { High: 3, Medium: 2, Low: 1 };
        return (priorityScore[b.priority] || 0) - (priorityScore[a.priority] || 0);
      }
      return 0;
    });

    return result;
  }, [tasks, searchQuery, statusFilter, priorityFilter, sortBy]);

  // Handlers
  const handleCreateNew = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleDeletePrompt = (task) => {
    setTaskToDelete(task);
    setIsDeleteOpen(true);
  };

  const handleFormSubmit = async (data) => {
    setIsSubmitting(true);
    let res;
    if (editingTask) {
      res = await updateTask(editingTask._id, data);
    } else {
      res = await createTask(data);
    }
    setIsSubmitting(false);
    
    if (res.success) {
      setIsFormOpen(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!taskToDelete) return;
    setIsSubmitting(true);
    const res = await deleteTask(taskToDelete._id);
    setIsSubmitting(false);
    if (res.success) {
      setIsDeleteOpen(false);
      setTaskToDelete(null);
    }
  };

  if (error && tasks.length === 0) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center text-center">
        <AlertCircle className="h-10 w-10 text-destructive mb-4" />
        <h2 className="text-xl font-semibold mb-2">Error Loading Tasks</h2>
        <p className="text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header & Stats */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage your tasks effectively.</p>
        </div>
        
        <div className="flex gap-4">
          <div className="flex flex-col items-center justify-center rounded-lg bg-card border border-border p-3 px-6 shadow-sm">
            <span className="text-sm text-muted-foreground font-medium">Total</span>
            <span className="text-2xl font-bold text-foreground">{stats.total}</span>
          </div>
          <div className="flex flex-col items-center justify-center rounded-lg bg-card border border-border p-3 px-6 shadow-sm">
            <span className="text-sm text-muted-foreground font-medium">Done</span>
            <span className="text-2xl font-bold text-emerald-500">{stats.completed}</span>
          </div>
          <Button onClick={handleCreateNew} size="lg" className="h-full flex-col sm:flex-row gap-2">
            <Plus className="h-5 w-5" />
            <span className="hidden sm:inline">New Task</span>
          </Button>
        </div>
      </div>

      {/* Controls: Search, Filter, Sort */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-card rounded-xl border border-border shadow-sm">
        <div className="relative md:col-span-1 lg:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search tasks..." 
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground shrink-0" />
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <SortAsc className="h-4 w-4 text-muted-foreground shrink-0" />
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="Newest">Newest First</option>
            <option value="Oldest">Oldest First</option>
            <option value="Due Date">Due Date</option>
            <option value="Priority">Priority</option>
          </Select>
        </div>
      </div>

      {/* Task List */}
      {loading && tasks.length === 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-40 rounded-xl bg-card border border-border animate-pulse" />
          ))}
        </div>
      ) : processedTasks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {processedTasks.map((task) => (
            <TaskCard 
              key={task._id || Math.random().toString()} 
              task={task} 
              onEdit={handleEdit}
              onDelete={handleDeletePrompt}
            />
          ))}
        </div>
      ) : (
        <div className="flex h-64 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/50">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted mb-4">
            <CheckSquare className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-card-foreground">No tasks found</h3>
          <p className="text-sm text-muted-foreground mb-4 text-center max-w-sm mt-1">
            {searchQuery || statusFilter !== "All" 
              ? "Try adjusting your filters or search query to find what you're looking for." 
              : "You haven't created any tasks yet. Click the button above to get started."}
          </p>
          {(searchQuery || statusFilter !== "All" || priorityFilter !== "All") && (
            <Button variant="outline" onClick={() => {
              setSearchQuery("");
              setStatusFilter("All");
              setPriorityFilter("All");
            }}>
              Clear Filters
            </Button>
          )}
        </div>
      )}

      {/* Form Modal */}
      <Modal 
        isOpen={isFormOpen} 
        onClose={() => !isSubmitting && setIsFormOpen(false)}
        title={editingTask ? "Edit Task" : "Create New Task"}
      >
        <TaskForm 
          initialData={editingTask} 
          onSubmit={handleFormSubmit}
          onCancel={() => setIsFormOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={() => !isSubmitting && setIsDeleteOpen(false)}
        title="Delete Task"
      >
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete <span className="font-semibold text-foreground">"{taskToDelete?.title}"</span>? 
            This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2 pt-4">
            <Button 
              variant="outline" 
              onClick={() => setIsDeleteOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleConfirmDelete}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Deleting..." : "Delete Task"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}


