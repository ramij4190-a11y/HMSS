import { Button } from "@/components/ui/button";
import { Plus, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface HeaderProps {
  title: string;
  subtitle: string;
  onAddNew?: () => void;
  showAddButton?: boolean;
}

export function Header({ title, subtitle, onAddNew, showAddButton = true }: HeaderProps) {
  const { user } = useAuth();

  return (
    <header className="bg-white shadow-sm border-b border-slate-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{title}</h2>
          <p className="text-slate-600">{subtitle}</p>
        </div>
        <div className="flex items-center space-x-4">
          {showAddButton && onAddNew && (
            <Button
              onClick={onAddNew}
              className="bg-blue-600 text-white hover:bg-blue-700 font-medium"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add New
            </Button>
          )}
          <div className="flex items-center space-x-3 pl-4 border-l border-slate-200">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-800">
                {user?.firstName && user?.lastName 
                  ? `${user.firstName} ${user.lastName}`
                  : user?.email || "Administrator"
                }
              </p>
              <p className="text-xs text-slate-500">Administrator</p>
            </div>
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              {user?.profileImageUrl ? (
                <img 
                  src={user.profileImageUrl} 
                  alt="Profile" 
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <User className="text-white h-5 w-5" />
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
