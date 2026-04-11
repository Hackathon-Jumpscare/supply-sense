import { Link } from "react-router-dom";
import { User, Upload } from "lucide-react";

const Navbar = () => {
  return (
    <nav className="border-b border-border bg-card px-6 py-3 flex items-center justify-between">
      <Link to="/dashboard" className="text-xl font-bold text-primary tracking-tight font-mono">
        SupplySense
      </Link>
      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <Upload className="w-4 h-4" />
          Upload CSV
        </Link>
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center">
            <User className="w-4 h-4" />
          </div>
          <span>Demo User</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
