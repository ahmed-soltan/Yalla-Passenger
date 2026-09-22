import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';

export function NotificationListener() {
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data;

        if (data?.type === 'lesson') {
          router.push({
            pathname: '/(student)/(tabs)/courses/[courseId]/lessons/[itemId]',
            params: {
              courseId: String(data.courseId),
              itemId: String(data.lessonId),
            },
          });
        }

        if (data?.type === 'quiz') {
          router.push({
            pathname: '/(student)/(tabs)/courses/[courseId]/quizzes/[itemId]',
            params: {
              courseId: String(data.courseId),
              itemId: String(data.quizId),
            },
          });
        }

        if (data?.type === 'assignment') {
          router.push({
            pathname:
              '/(student)/(tabs)/courses/[courseId]/assignments/[itemId]',
            params: {
              courseId: String(data.courseId),
              itemId: String(data.assignmentId),
            },
          });
        }

        if (data?.type === 'liveSession') {
          router.push({
            pathname:
              '/(student)/(tabs)/courses/[courseId]/live-sessions/[sessionId]',
            params: {
              courseId: String(data.courseId),
              sessionId: String(data.sessionId),
            },
          });
        }

        if (data?.type === 'announcement' || data?.type === 'sendReminder') {
          router.push('/notifications');
        }
      }
    );

    return () => subscription.remove();
  }, []);

  return null;
}
