// src/components/TaskList/TaskList.tsx
import React, { useState, useEffect } from 'react';
import { Task } from '../../types/Task';
import TaskItem from '../TaskItem/TaskItem';

interface TaskListProps {
  tasks: Task[];
  onTaskUpdate: (task: Task) => void;
  onTaskDelete: (taskId: string) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onTaskUpdate, onTaskDelete }) => {
  const [filteredTasks, setFilteredTasks] = useState<Task[]>(tasks);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Filter tasks based on the search term
    setFilteredTasks(tasks.filter((task) =>
      task.title.toLowerCase().includes(searchTerm.toLowerCase())
    ));
  }, [tasks, searchTerm]);

  const handleTaskUpdate = (updatedTask: Task) => {
    onTaskUpdate(updatedTask);
  };

  const handleTaskDelete = (taskId: string) => {
    onTaskDelete(taskId);
  };

  const handleSearchTermChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  return (
    <div className="task-list">
      <div className="task-list-header">
        <h2>Tasks</h2>
        <input
          type="text"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={handleSearchTermChange}
        />
      </div>
      <ul className="task-list-items">
        {filteredTasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onTaskUpdate={handleTaskUpdate}
            onTaskDelete={handleTaskDelete}
          />
        ))}
      </ul>
    </div>
  );
};

export default TaskList;

// src/components/TaskItem/TaskItem.tsx
import React, { useState } from 'react';
import { Task } from '../../types/Task';

interface TaskItemProps {
  task: Task;
  onTaskUpdate: (task: Task) => void;
  onTaskDelete: (taskId: string) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onTaskUpdate, onTaskDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);

  const handleTitleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(event.target.value);
  };

  const handleDescriptionChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(event.target.value);
  };

  const handleTaskUpdate = () => {
    const updatedTask: Task = {
      ...task,
      title,
      description,
    };
    onTaskUpdate(updatedTask);
    setIsEditing(false);
  };

  const handleTaskDelete = () => {
    onTaskDelete(task.id);
  };

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleCancelClick = () => {
    setIsEditing(false);
    setTitle(task.title);
    setDescription(task.description);
  };

  return (
    <li className="task-item">
      {isEditing ? (
        <div className="task-item-edit">
          <input type="text" value={title} onChange={handleTitleChange} />
          <textarea value={description} onChange={handleDescriptionChange} />
          <div className="task-item-actions">
            <button onClick={handleTaskUpdate}>Save</button>
            <button onClick={handleCancelClick}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="task-item-view">
          <h3>{task.title}</h3>
          <p>{task.description}</p>
          <div className="task-item-actions">
            <button onClick={handleEditClick}>Edit</button>
            <button onClick={handleTaskDelete}>Delete</button>
          </div>
        </div>
      )}
    </li>
  );
};

export default TaskItem;