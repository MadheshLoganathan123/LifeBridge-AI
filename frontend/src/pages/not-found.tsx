import { AlertCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'wouter';

export default function NotFound() {
  return (
    <div className="surface-card mx-auto mt-16 max-w-lg p-8 text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950/60 text-primary">
        <AlertCircle size={24} />
      </div>
      <h1 className="text-2xl font-extrabold text-foreground">Page Not Found</h1>
      <p className="text-sm text-muted-foreground">
        The requested healthcare operations route does not exist or has been relocated.
      </p>
      <div className="pt-4">
        <Link href="/" className="btn btn-primary inline-flex items-center gap-2">
          <ArrowLeft size={16} /> Return to Command Center
        </Link>
      </div>
    </div>
  );
}
