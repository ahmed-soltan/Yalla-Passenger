import { Icon } from '@/shared/ui/icon';
import { Text, TextClassContext } from '@/shared/ui/text';
import { cn } from '@/shared/lib/cn';
import type { LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { View } from 'react-native';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './alert-dialog';

function Alert({
  className,
  variant,
  children,
  icon,
  iconClassName,
  ...props
}: React.ComponentProps<typeof View> &
  React.RefAttributes<View> & {
    icon: LucideIcon;
    variant?: 'default' | 'destructive';
    iconClassName?: string;
  }) {
  return (
    <TextClassContext.Provider
      value={cn(
        'text-sm text-foreground',
        variant === 'destructive' && 'text-destructive',
        className
      )}>
      <View
        role="alert"
        className={cn(
          'relative w-full rounded-lg border border-border bg-card px-4 pb-2 pt-3.5',
          className
        )}
        {...props}>
        <View className="absolute left-3.5 top-3">
          <Icon
            as={icon}
            className={cn('size-4', variant === 'destructive' && 'text-destructive', iconClassName)}
          />
        </View>
        {children}
      </View>
    </TextClassContext.Provider>
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return (
    <Text
      className={cn('mb-1 ml-0.5 min-h-4 pl-6 font-medium leading-none tracking-tight', className)}
      {...props}
    />
  );
}

function AlertDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  const textClass = React.useContext(TextClassContext);
  return (
    <Text
      className={cn(
        'ml-0.5 pb-1.5 pl-6 text-sm leading-relaxed text-muted-foreground',
        textClass?.includes('text-destructive') && 'text-destructive/90',
        className
      )}
      {...props}
    />
  );
}

export type AppAlertButton = {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void | Promise<void>;
};

export type AppAlertOptions = {
  title: string;
  message?: string;
  buttons?: AppAlertButton[];
};

type AppAlertContextValue = {
  show: (title: string, message?: string, buttons?: AppAlertButton[]) => void;
};

const AppAlertContext = React.createContext<AppAlertContextValue | null>(null);

export function AppAlertProvider({ children }: { children: React.ReactNode }) {
  const [current, setCurrent] = React.useState<AppAlertOptions | null>(null);

  const show = React.useCallback((title: string, message?: string, buttons?: AppAlertButton[]) => {
    setCurrent({ title, message, buttons });
  }, []);

  const close = React.useCallback(() => setCurrent(null), []);
  const buttons = current?.buttons?.length
    ? current.buttons
    : [{ text: 'حسنًا', style: 'default' as const }];

  return (
    <AppAlertContext.Provider value={{ show }}>
      {children}
      <AlertDialog open={current !== null} onOpenChange={(open) => !open && close()}>
        {current ? (
          <AlertDialogContent className="rounded-3xl p-5">
            <AlertDialogHeader className="items-start">
              <AlertDialogTitle className="w-full text-right text-xl font-bold">
                {current.title}
              </AlertDialogTitle>
              {current.message ? (
                <AlertDialogDescription className="w-full text-right text-sm leading-6">
                  {current.message}
                </AlertDialogDescription>
              ) : null}
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-2">
              {buttons.map((button, index) => {
                const onPress = () => {
                  close();
                  void button.onPress?.();
                };

                return button.style === 'cancel' ? (
                  <AlertDialogCancel key={`${button.text}-${index}`} onPress={onPress}>
                    <Text>{button.text}</Text>
                  </AlertDialogCancel>
                ) : (
                  <AlertDialogAction
                    key={`${button.text}-${index}`}
                    onPress={onPress}
                    className={button.style === 'destructive' ? 'bg-destructive' : undefined}>
                    <Text>{button.text}</Text>
                  </AlertDialogAction>
                );
              })}
            </AlertDialogFooter>
          </AlertDialogContent>
        ) : null}
      </AlertDialog>
    </AppAlertContext.Provider>
  );
}

export function useAppAlert() {
  const context = React.useContext(AppAlertContext);

  if (!context) {
    throw new Error('useAppAlert must be used within AppAlertProvider');
  }

  return context;
}

export { Alert, AlertDescription, AlertTitle };
