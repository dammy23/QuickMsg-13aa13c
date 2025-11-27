import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Save, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/useToast';
import { getSettings, saveSettings, Settings } from '@/api/settings';
import { Separator } from '@/components/ui/separator';

export function SettingsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [showAuthToken, setShowAuthToken] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<Settings>({
    defaultValues: {
      twilioAccountSid: '',
      twilioAuthToken: '',
      twilioPhoneNumber: '',
      sendgridApiKey: '',
      fromEmail: '',
    },
  });

  useEffect(() => {
    const loadSettings = async () => {
      try {
        console.log('Loading settings...');
        const { settings } = await getSettings();
        if (settings) {
          reset(settings);
          console.log('Settings loaded successfully');
        }
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to load settings';
        console.error('Failed to load settings:', error);
        toast({
          title: 'Error',
          description: errorMessage,
          variant: 'destructive',
        });
      } finally {
        setInitialLoading(false);
      }
    };

    loadSettings();
  }, [reset, toast]);

  useEffect(() => {
    const subscription = watch(() => {
      setHasChanges(true);
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  const onSubmit = async (data: Settings) => {
    setLoading(true);
    try {
      console.log('Submitting settings...');
      const response = await saveSettings(data);
      setLastSaved(new Date());
      setHasChanges(false);
      toast({
        title: 'Success',
        description: response.message,
        variant: 'default',
      });
      console.log('Settings saved successfully');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save settings';
      console.error('Failed to save settings:', error);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Configure your Twilio and SendGrid credentials to start sending messages
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="border-2 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
            <CardTitle className="flex items-center space-x-2">
              <span>Twilio SMS Settings</span>
            </CardTitle>
            <CardDescription>
              Configure your Twilio credentials for sending SMS messages
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="twilioAccountSid">
                Account SID <span className="text-destructive">*</span>
              </Label>
              <Input
                id="twilioAccountSid"
                placeholder="Enter your Twilio Account SID"
                {...register('twilioAccountSid', {
                  required: 'Account SID is required',
                })}
                className={errors.twilioAccountSid ? 'border-destructive' : ''}
              />
              {errors.twilioAccountSid && (
                <p className="text-sm text-destructive">{errors.twilioAccountSid.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="twilioAuthToken">
                Auth Token <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="twilioAuthToken"
                  type={showAuthToken ? 'text' : 'password'}
                  placeholder="Enter your Twilio Auth Token"
                  {...register('twilioAuthToken', {
                    required: 'Auth Token is required',
                  })}
                  className={errors.twilioAuthToken ? 'border-destructive pr-10' : 'pr-10'}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full"
                  onClick={() => setShowAuthToken(!showAuthToken)}
                >
                  {showAuthToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              {errors.twilioAuthToken && (
                <p className="text-sm text-destructive">{errors.twilioAuthToken.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="twilioPhoneNumber">
                SMS From Phone Number <span className="text-destructive">*</span>
              </Label>
              <Input
                id="twilioPhoneNumber"
                placeholder="+1234567890"
                {...register('twilioPhoneNumber', {
                  required: 'Phone number is required',
                  pattern: {
                    value: /^\+[1-9]\d{1,14}$/,
                    message: 'Phone number must be in E.164 format (e.g., +1234567890)',
                  },
                })}
                className={errors.twilioPhoneNumber ? 'border-destructive' : ''}
              />
              <p className="text-sm text-muted-foreground">
                Must be a Twilio phone number in E.164 format
              </p>
              {errors.twilioPhoneNumber && (
                <p className="text-sm text-destructive">{errors.twilioPhoneNumber.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-2 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
            <CardTitle>Email Settings</CardTitle>
            <CardDescription>
              Configure your SendGrid credentials for sending emails
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="sendgridApiKey">
                SendGrid API Key <span className="text-destructive">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="sendgridApiKey"
                  type={showApiKey ? 'text' : 'password'}
                  placeholder="Enter your SendGrid API Key"
                  {...register('sendgridApiKey', {
                    required: 'SendGrid API Key is required',
                  })}
                  className={errors.sendgridApiKey ? 'border-destructive pr-10' : 'pr-10'}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full"
                  onClick={() => setShowApiKey(!showApiKey)}
                >
                  {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              {errors.sendgridApiKey && (
                <p className="text-sm text-destructive">{errors.sendgridApiKey.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fromEmail">
                From Email Address <span className="text-destructive">*</span>
              </Label>
              <Input
                id="fromEmail"
                type="email"
                placeholder="sender@yourdomain.com"
                {...register('fromEmail', {
                  required: 'From email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email format',
                  },
                })}
                className={errors.fromEmail ? 'border-destructive' : ''}
              />
              <p className="text-sm text-muted-foreground">Must be verified in SendGrid</p>
              {errors.fromEmail && (
                <p className="text-sm text-destructive">{errors.fromEmail.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            {lastSaved && (
              <>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>
                  Last saved: {lastSaved.toLocaleTimeString()} on{' '}
                  {lastSaved.toLocaleDateString()}
                </span>
              </>
            )}
            {hasChanges && !loading && (
              <span className="flex items-center space-x-1 text-orange-600">
                <span className="h-2 w-2 rounded-full bg-orange-600 animate-pulse"></span>
                <span>Unsaved changes</span>
              </span>
            )}
          </div>
          <Button
            type="submit"
            size="lg"
            disabled={loading || !hasChanges}
            className="min-w-[200px] bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Settings
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}