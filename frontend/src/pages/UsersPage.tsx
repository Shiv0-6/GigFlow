import React, { useEffect, useState } from 'react';
import { UserCog, Shield, User as UserIcon } from 'lucide-react';
import { authService } from '../services/authService';
import { User } from '../types';
import { StatCard, EmptyState, Skeleton } from '../components/ui';
import { getErrorMessage } from '../services/api';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';

export const UsersPage: React.FC = () => {
  const currentUser = useAuthStore((s) => s.user);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await authService.getUsers();
        if (res.success && res.data) setUsers(res.data.users);
      } catch (error) {
        toast.error(getErrorMessage(error));
      } finally {
        setIsLoading(false);
      }
    };
    fetch();
  }, []);

  const toggleRole = async (user: User) => {
    const newRole = user.role === 'admin' ? 'sales' : 'admin';
    setUpdatingId(user._id);
    try {
      const res = await authService.updateUserRole(user._id, newRole);
      if (res.success && res.data) {
        setUsers((prev) => prev.map((u) => (u._id === user._id ? res.data!.user : u)));
        toast.success(`${user.name} is now ${newRole}`);
      }
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUpdatingId(null);
    }
  };

  const adminCount = users.filter((u) => u.role === 'admin').length;
  const salesCount = users.filter((u) => u.role === 'sales').length;

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-700" style={{ color: 'var(--text-primary)' }}>
          User Management
        </h1>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
          Manage team roles and permissions
        </p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total Users" value={users.length} icon={<UserIcon size={18} />} color="#14b8a6" loading={isLoading} />
        <StatCard label="Admins" value={adminCount} icon={<Shield size={18} />} color="#a855f7" loading={isLoading} />
        <StatCard label="Sales Users" value={salesCount} icon={<UserCog size={18} />} color="#f59e0b" loading={isLoading} />
      </div>

      <div className="card overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="w-9 h-9 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-1/4" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-7 w-24 rounded-lg" />
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <EmptyState icon={<UserCog size={24} />} title="No users found" />
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--bg-border)' }}>
            {users.map((user) => (
              <div
                key={user._id}
                className="flex items-center gap-4 px-5 py-4 transition-colors"
                style={{ borderColor: 'var(--bg-border)' }}
                onMouseEnter={(e) => ((e.currentTarget as HTMLElement).style.background = 'var(--bg-hover)')}
                onMouseLeave={(e) => ((e.currentTarget as HTMLElement).style.background = '')}
              >
                {/* Avatar */}
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold flex-shrink-0"
                  style={{ background: 'var(--bg-border)', color: 'var(--text-secondary)' }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {user.name}
                    </p>
                    {user._id === currentUser?._id && (
                      <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--bg-border)', color: 'var(--text-muted)' }}>
                        You
                      </span>
                    )}
                  </div>
                  <p className="text-xs truncate font-mono" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
                </div>

                {/* Role badge */}
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    user.role === 'admin'
                      ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                      : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  }`}
                >
                  {user.role}
                </span>

                {/* Toggle role button (can't change own role) */}
                {user._id !== currentUser?._id && (
                  <button
                    onClick={() => toggleRole(user)}
                    disabled={updatingId === user._id}
                    className="btn-secondary text-xs px-3 py-1.5 shrink-0"
                  >
                    {updatingId === user._id
                      ? 'Updating…'
                      : `Make ${user.role === 'admin' ? 'Sales' : 'Admin'}`}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
