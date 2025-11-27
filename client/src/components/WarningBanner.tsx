import { AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface WarningBannerProps {
  message: string;
  linkTo: string;
  linkText: string;
}

export function WarningBanner({ message, linkTo, linkText }: WarningBannerProps) {
  return (
    <Alert className="mb-6 border-orange-500 bg-orange-50 dark:bg-orange-950/20">
      <AlertCircle className="h-4 w-4 text-orange-600 dark:text-orange-400" />
      <AlertDescription className="text-orange-800 dark:text-orange-200">
        {message}{' '}
        <Link to={linkTo} className="font-medium underline hover:no-underline">
          {linkText}
        </Link>
      </AlertDescription>
    </Alert>
  );
}