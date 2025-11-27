import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Send, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/useToast';
import { sendEmail, SendEmailRequest } from '@/api/email';
import { getSettings } from '@/api/settings';
import { WarningBanner } from '@/components/WarningBanner';

export function EmailPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [settingsConfigured, setSettingsConfigured] = useState(false);
  const [checkingSettings, setCheckingSettings] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<SendEmailRequest>({
    defaultValues: {
      to: '',
      subject: '',
      message: '',
    },
  });

  useEffect(() => {
    const checkSettings = async () => {
      try {
        console.log('Checking email settings...');
        const { settings } = await getSettings();
        const configured = !!settings?.sendgridApiKey && !!settings?.fromEmail;
        setSettingsConfigured(configured);
        console.log('Email settings configured:', configured);
      } catch (error) {
        console.error('Failed to check settings:', error);
        setSettingsConfigured(false);
      } finally {
        setCheckingSettings(false);
      }
    };

    checkSettings();
  }, []);

  const onSubmit = async (data: SendEmailRequest) => {
    setLoading(true);
    try {
      console.log('Sending email...');
      const response = await sendEmail(data);
      toast({
        title: 'Success',
        description: response.message,
        variant: 'default',
      });
      reset();
      console.log('Email sent successfully');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send email';
      console.error('Failed to send email:', error);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (checkingSettings) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center space-x-2">
          <Mail className="h-8 w-8 text-primary" />
          <span>Send Email</span>
        </h1>
        <p className="text-muted-foreground mt-2">
          Send emails using SendGrid
        </p>
      </div>

      {!settingsConfigured && (
        <WarningBanner
          message="Please configure your email settings first."
          linkTo="/settings"
          linkText="Go to Settings"
        />
      )}

      <Card className="border-2 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20">
          <CardTitle>New Email Message</CardTitle>
          <CardDescription>Enter the recipient's email, subject, and message</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="to">
                Recipient Email <span className="text-destructive">*</span>
              </Label>
              <Input
                id="to"
                type="email"
                placeholder="recipient@example.com"
                disabled={!settingsConfigured}
                {...register('to', {
                  required: 'Email address is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email format',
                  },
                })}
                className={errors.to ? 'border-destructive' : ''}
              />
              {errors.to && <p className="text-sm text-destructive">{errors.to.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">
                Subject <span className="text-destructive">*</span>
              </Label>
              <Input
                id="subject"
                placeholder="Email subject"
                disabled={!settingsConfigured}
                {...register('subject', {
                  required: 'Subject is required',
                  maxLength: {
                    value: 200,
                    message: 'Subject must not exceed 200 characters',
                  },
                })}
                className={errors.subject ? 'border-destructive' : ''}
              />
              {errors.subject && (
                <p className="text-sm text-destructive">{errors.subject.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">
                Message Body <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="message"
                placeholder="Type your email message here..."
                rows={10}
                disabled={!settingsConfigured}
                {...register('message', {
                  required: 'Message cannot be empty',
                })}
                className={errors.message ? 'border-destructive' : ''}
              />
              {errors.message && (
                <p className="text-sm text-destructive">{errors.message.message}</p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={loading || !settingsConfigured}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Sending...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send Email
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}