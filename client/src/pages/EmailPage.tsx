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

interface FormData {
  to: string;
  subject: string;
  message: string;
}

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
    setError,
  } = useForm<FormData>({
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

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      console.log('Sending email...');

      // Parse email addresses - split by newlines, commas, or semicolons
      const emailsRaw = data.to
        .split(/[\n,;]+/)
        .map(email => email.trim())
        .filter(email => email.length > 0);

      if (emailsRaw.length === 0) {
        setError('to', {
          type: 'manual',
          message: 'At least one email address is required',
        });
        setLoading(false);
        return;
      }

      // Validate all email addresses
      const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
      const invalidEmails = emailsRaw.filter(email => !emailRegex.test(email));
      if (invalidEmails.length > 0) {
        setError('to', {
          type: 'manual',
          message: `Invalid email format: ${invalidEmails.join(', ')}`,
        });
        setLoading(false);
        return;
      }

      const requestData: SendEmailRequest = {
        to: emailsRaw.length === 1 ? emailsRaw[0] : emailsRaw,
        subject: data.subject,
        message: data.message,
      };

      const response = await sendEmail(requestData);

      // Handle response for both single and multiple recipients
      if (response.results && response.results.length > 0) {
        // Multiple recipients
        const failures = response.results.filter(r => !r.success);

        if (failures.length > 0 && response.successCount && response.successCount > 0) {
          // Partial success
          toast({
            title: 'Partial Success',
            description: `Email sent to ${response.successCount} out of ${response.totalCount} recipients. ${failures.length} failed.`,
            variant: 'default',
          });
        } else if (response.successCount && response.successCount > 0) {
          // All success
          toast({
            title: 'Success',
            description: response.message,
            variant: 'default',
          });
        }

        // Log failures for debugging
        if (failures.length > 0) {
          console.error('Failed recipients:', failures);
        }
      } else {
        // Single recipient
        toast({
          title: 'Success',
          description: response.message,
          variant: 'default',
        });
      }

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
          Send emails to one or multiple recipients using SendGrid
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
          <CardDescription>Enter one or multiple email addresses, subject, and message</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="to">
                Recipient Email(s) <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="to"
                placeholder="recipient@example.com&#10;another@example.com&#10;or comma-separated: email1@example.com, email2@example.com"
                rows={4}
                disabled={!settingsConfigured}
                {...register('to', {
                  required: 'At least one email address is required',
                })}
                className={errors.to ? 'border-destructive' : ''}
              />
              <p className="text-sm text-muted-foreground">
                Enter email addresses. Use one per line, or separate with commas.
              </p>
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
