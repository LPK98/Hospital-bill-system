import { useAuth } from "../../context/AuthContext";
import { LogOut, User } from "lucide-react";

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h2 className="text-lg font-semibold text-gray-800">
          Welcome back, <span className="text-blue-600">{user?.username}</span>
        </h2>
        <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1.5">
          <User className="h-4 w-4 text-gray-500" />
          <span className="text-sm text-gray-700">{user?.email}</span>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </header>
  );
}
