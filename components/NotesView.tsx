
import React, { useMemo } from 'react';
import { Task, ChannelConfig } from '../types';
import { CheckSquare, Square, Clock, AlertCircle, CalendarDays, FileText, Flag } from 'lucide-react';

interface NotesViewProps {
  tasks: Task[];
  channels: Record<string, ChannelConfig>;
  onToggleComplete: (task: Task) => void;
  onTaskClick: (task: Task) => void;
}

const NotesView: React.FC<NotesViewProps> = ({ tasks, channels, onToggleComplete, onTaskClick }) => {
  const groupedTasks = useMemo(() => {
    const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
    
    const overdue: Task[] = [];
    const todayTasks: Task[] = [];
    const upcoming: Task[] = [];
    const completed: Task[] = [];

    tasks.forEach(task => {
      if (task.isCompleted) {
        completed.push(task);
        return;
      }

      if (task.date < today) {
        overdue.push(task);
      } else if (task.date === today) {
        todayTasks.push(task);
      } else {
        upcoming.push(task);
      }
    });

    const sortFn = (a: Task, b: Task) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.startTime.localeCompare(b.startTime);
    };

    return {
      overdue: overdue.sort(sortFn),
      today: todayTasks.sort(sortFn),
      upcoming: upcoming.sort(sortFn),
      completed: completed.sort(sortFn).reverse()
    };
  }, [tasks]);

  const getPriorityStyles = (priority: string, isCompleted: boolean) => {
    if (isCompleted) return 'border-l-gray-300 dark:border-l-gray-600 bg-gray-50/50 dark:bg-gray-800/30';
    
    switch (priority) {
      case 'High':
        return 'border-l-red-500 bg-red-50/30 dark:bg-red-900/10 hover:bg-red-50/50';
      case 'Medium':
        return 'border-l-blue-500 bg-blue-50/30 dark:bg-blue-900/10 hover:bg-blue-50/50';
      case 'Low':
        return 'border-l-slate-400 bg-slate-50/30 dark:bg-slate-800/20 hover:bg-slate-50/50';
      default:
        return 'border-l-gray-300 bg-white dark:bg-gray-800';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'Medium':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
      case 'Low':
        return 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const renderTaskGroup = (title: string, groupTasks: Task[], icon: React.ReactNode, type: 'danger' | 'primary' | 'neutral' | 'muted') => {
    if (groupTasks.length === 0 && type !== 'primary') return null;

    const headerColors = {
        danger: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20',
        primary: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20',
        neutral: 'text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800',
        muted: 'text-gray-500 dark:text-gray-500 bg-gray-50 dark:bg-gray-800/50'
    };

    return (
      <div className="mb-8">
        <div className={`flex items-center gap-3 p-3 rounded-2xl mb-4 ${headerColors[type]}`}>
          {icon}
          <h3 className="font-black text-lg">{title}</h3>
          <span className="ml-auto text-xs font-black px-2.5 py-1 rounded-full bg-white/50 dark:bg-black/20">
            {groupTasks.length}
          </span>
        </div>
        
        {groupTasks.length === 0 ? (
            <div className="text-center py-10 border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-3xl text-gray-400 italic">
                Tuyệt vời! Không có công việc nào tồn đọng.
            </div>
        ) : (
            <div className="grid grid-cols-1 gap-3">
            {groupTasks.map(task => {
                const channelStyle = channels[task.channel] || { color: 'text-gray-700', bg: 'bg-gray-100', darkBg: 'dark:bg-gray-800/50' };
                const priorityClass = getPriorityStyles(task.priority, task.isCompleted);
                const badgeClass = getPriorityBadge(task.priority);

                return (
                <div 
                    key={task.id}
                    className={`group relative flex items-start gap-4 p-5 rounded-2xl border-y border-r border-l-4 transition-all hover:shadow-lg
                        ${priorityClass}
                        ${task.isCompleted ? 'opacity-60 grayscale-[0.5]' : 'border-gray-100 dark:border-gray-700'}
                    `}
                >
                    <button 
                        onClick={() => onToggleComplete(task)}
                        className={`mt-1 flex-shrink-0 transition-transform active:scale-90 ${task.isCompleted ? 'text-green-500' : 'text-gray-300 hover:text-blue-500'}`}
                    >
                        {task.isCompleted ? <CheckSquare size={26} strokeWidth={2.5} /> : <Square size={26} strokeWidth={2} />}
                    </button>

                    <div className="flex-1 cursor-pointer" onClick={() => onTaskClick(task)}>
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                            <h4 className={`font-black text-lg leading-tight ${task.isCompleted ? 'line-through text-gray-400' : 'text-gray-800 dark:text-white'}`}>
                                {task.title}
                            </h4>
                            <div className="flex items-center gap-1.5 ml-auto">
                                <span className={`text-[10px] px-2 py-0.5 rounded-lg font-black uppercase tracking-wider flex items-center gap-1 ${badgeClass}`}>
                                    <Flag size={10} fill="currentColor" /> {task.priority === 'High' ? 'Ưu tiên cao' : task.priority === 'Medium' ? 'Trung bình' : 'Ưu tiên thấp'}
                                </span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-lg font-black uppercase tracking-wider ${channelStyle.bg} ${channelStyle.color} ${channelStyle.darkBg}`}>
                                    {task.channel}
                                </span>
                            </div>
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-bold text-gray-400 dark:text-gray-500">
                             <div className="flex items-center gap-1.5">
                                <Clock size={14} className="text-blue-500" />
                                <span>{task.startTime} <span className="opacity-50">• {task.duration} phút</span></span>
                             </div>
                             <div className="flex items-center gap-1.5">
                                <CalendarDays size={14} className="text-purple-500" />
                                <span>{task.date.split('-').reverse().join('/')}</span>
                             </div>
                        </div>
                        
                        {task.notes && (
                            <div className="mt-3 p-3 bg-white/60 dark:bg-gray-900/40 rounded-xl text-sm text-gray-600 dark:text-gray-300 border border-gray-100/50 dark:border-gray-700/30">
                                <div className="flex gap-2">
                                    <FileText size={14} className="mt-0.5 flex-shrink-0 text-gray-400" />
                                    <p className="line-clamp-3 leading-relaxed">{task.notes}</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                );
            })}
            </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto bg-gray-50 dark:bg-gray-900/50 custom-scrollbar">
      <div className="max-w-4xl mx-auto p-6 lg:p-10">
        <div className="mb-10">
            <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-3 tracking-tight">Sổ tay công việc 📝</h2>
            <p className="text-gray-500 dark:text-gray-400 font-medium">Toàn bộ nhiệm vụ được phân loại theo mức độ ưu tiên và thời gian.</p>
        </div>

        {groupedTasks.overdue.length > 0 && 
            renderTaskGroup('Quá hạn - Cần xử lý gấp', groupedTasks.overdue, <AlertCircle className="text-red-600" />, 'danger')
        }

        {renderTaskGroup('Hôm nay', groupedTasks.today, <Clock className="text-blue-600" />, 'primary')}

        {renderTaskGroup('Sắp tới', groupedTasks.upcoming, <CalendarDays className="text-gray-600" />, 'neutral')}

        {groupedTasks.completed.length > 0 && 
            renderTaskGroup('Đã hoàn thành', groupedTasks.completed, <CheckSquare className="text-gray-500" />, 'muted')
        }
      </div>
    </div>
  );
};

export default NotesView;
