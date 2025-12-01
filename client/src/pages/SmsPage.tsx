import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Send, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/useToast';
import { sendSms, SendSmsRequest } from '@/api/sms';
import { getSettings } from '@/api/settings';
import { WarningBanner } from '@/components/WarningBanner';

interface FormData {
  phoneNumbers: string;
  message: string;
}

export function SmsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [settingsConfigured, setSettingsConfigured] = useState(false);
  const [checkingSettings, setCheckingSettings] = useState(true);
  const [charCount, setCharCount] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setError,
  } = useForm<FormData>({
    defaultValues: {
      phoneNumbers: '',
      message: '',
    },
  });

  const messageValue = watch('message');

  useEffect(() => {
    setCharCount(messageValue?.length || 0);
  }, [messageValue]);

  useEffect(() => {
    const checkSettings = async () => {
      try {
        console.log('Checking SMS settings...');
        const { settings } = await getSettings();
        const configured =
          !!settings?.twilioAccountSid &&
          !!settings?.twilioAuthToken &&
          !!settings?.twilioPhoneNumber;
        setSettingsConfigured(configured);
        console.log('SMS settings configured:', configured);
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
      console.log('Sending SMS...');

      // Parse phone numbers - split by newlines, commas, or semicolons
      const phoneNumbersRaw = data.phoneNumbers
        .split(/[\n,;]+/)
        .map(num => num.trim())
        .filter(num => num.length > 0);

      if (phoneNumbersRaw.length === 0) {
        setError('phoneNumbers', {
          type: 'manual',
          message: 'At least one phone number is required',
        });
        setLoading(false);
        return;
      }

      // Validate all phone numbers
      const invalidNumbers = phoneNumbersRaw.filter(num => !num.startsWith('+'));
      if (invalidNumbers.length > 0) {
        setError('phoneNumbers', {
          type: 'manual',
          message: `Invalid phone number format (must start with +): ${invalidNumbers.join(', ')}`,
        });
        setLoading(false);
        return;
      }

      const requestData: SendSmsRequest = {
        phoneNumber: phoneNumbersRaw.length === 1 ? phoneNumbersRaw[0] : phoneNumbersRaw,
        message: data.message,
      };

      const response = await sendSms(requestData);

      // Handle response for both single and multiple recipients
      if (response.results && response.results.length > 0) {
        // Multiple recipients
        const failures = response.results.filter(r => !r.success);

        if (failures.length > 0 && response.successCount && response.successCount > 0) {
          // Partial success
          toast({
            title: 'Partial Success',
            description: `SMS sent to ${response.successCount} out of ${response.totalCount} recipients. ${failures.length} failed.`,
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
      console.log('SMS sent successfully');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send SMS';
      console.error('Failed to send SMS:', error);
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
          <MessageSquare className="h-8 w-8 text-primary" />
          <span>Send SMS</span>
        </h1>
        <p className="text-muted-foreground mt-2">
          Send SMS messages to one or multiple phone numbers using Twilio
        </p>
      </div>

      {!settingsConfigured && (
        <WarningBanner
          message="Please configure your Twilio settings first."
          linkTo="/settings"
          linkText="Go to Settings"
        />
      )}

      <Card className="border-2 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20">
          <CardTitle>New SMS Message</CardTitle>
          <CardDescription>Enter one or multiple phone numbers and your message</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="phoneNumbers">
                Recipient Phone Numbers <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="phoneNumbers"
                placeholder="+1234567890&#10;+0987654321&#10;or comma-separated: +1234567890, +0987654321"
                rows={4}
                disabled={!settingsConfigured}
                {...register('phoneNumbers', {
                  required: 'At least one phone number is required',
                })}
                className={errors.phoneNumbers ? 'border-destructive' : ''}
              />
              <p className="text-sm text-muted-foreground">
                Enter phone numbers in international format (e.g., +1234567890). Use one per line, or separate with commas.
              </p>
              {errors.phoneNumbers && <p className="text-sm text-destructive">{errors.phoneNumbers.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">
                Message <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="message"
                placeholder="Type your message here..."
                rows={5}
                disabled={!settingsConfigured}
                {...register('message', {
                  required: 'Message cannot be empty',
                  maxLength: {
                    value: 1600,
                    message: 'Message is too long (maximum 1600 characters)',
                  },
                })}
                className={errors.message ? 'border-destructive' : ''}
              />
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {charCount > 160 && 'Long messages will be sent as multiple SMS'}
                </p>
                <p
                  className={`text-sm font-medium ${
                    charCount > 160
                      ? 'text-orange-600 dark:text-orange-400'
                      : 'text-muted-foreground'
                  }`}
                >
                  {charCount} / 160 characters
                </p>
              </div>
              {errors.message && (
                <p className="text-sm text-destructive">{errors.message.message}</p>
              )}
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={loading || !settingsConfigured}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Sending...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Send SMS
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
