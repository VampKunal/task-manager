import { Calendar, Clock, Edit2, Trash2 } from "lucide-react";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";

const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'completed': return 'success';
    case 'in progress': return 'warning';
    default: return 'secondary';
  }
};

const getPriorityColor = (priority) => {
  switch (priority?.toLowerCase()) {
    case 'high': return 'destructive';
    case 'medium': return 'warning';
    default: return 'outline';
  }
};

export default function TaskCard({ task, onEdit, onDelete }) {
  const formattedDate = task.dueDate 
    ? new Date(task.dueDate).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'No due date';

  return (
    <div className="group relative rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:shadow-md hover:border-primary/30">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-1">
          <h3 className="font-semibold leading-none tracking-tight text-card-foreground">
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-2">
              {task.description}
            </p>
          )}
        </div>
        
        <div className="flex shrink-0 items-center gap-1 opacity-100 sm:opacity-0 transition-opacity group-hover:opacity-100">
          <Button variant="ghost" size="icon" onClick={() => onEdit(task)} className="h-8 w-8 text-muted-foreground hover:text-primary">
            <Edit2 className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => onDelete(task)} className="h-8 w-8 text-muted-foreground hover:text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Badge variant={getStatusColor(task.status)}>
          {task.status || 'Pending'}
        </Badge>
        
        {task.priority && (
          <Badge variant={getPriorityColor(task.priority)}>
            {task.priority}
          </Badge>
        )}

        <div className="flex items-center text-xs text-muted-foreground ml-auto">
          <Calendar className="mr-1 h-3 w-3" />
          {formattedDate}
        </div>
      </div>
    </div>
  );
}
