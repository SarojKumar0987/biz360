<?php

namespace App\Helpers\Notification;

use App\Models\Notification;
use App\Models\NotificationTemplate;
use App\Models\ScheduledNotification;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class NotificationHelper
{
    /**
     * Create real-time In-App notification
     */
    // public static function createInAppNotification(array $data)
    // {
    //     if (!self::validateNotificationData($data)) {
    //         Log::warning("Notification validation failed", $data);
    //         return null;
    //     }

    //     if (self::isDuplicateNotification($data)) {
    //         return Notification::where([
    //             'event_type' => $data['event_type'],
    //             'business_id' => $data['business_id'],
    //         ])->first();
    //     }

    //     $template = NotificationTemplate::where('event_type', $data['event_type'])
    //         ->where('channel', 'IN_APP')
    //         ->where('is_active', true)
    //         ->first();

    //     if (!$template) {
    //         Log::warning("No active template for {$data['event_type']}");
    //         return null;
    //     }

    //     $description = self::renderTemplate($template->template_body);
    //     $header = $template->subject ?? ucfirst(str_replace('_', ' ', $data['event_type']));

    //     return Notification::create([
    //         'business_id' => $data['business_id'],
    //         'event_type' => $data['event_type'],
    //         'entity_type' => $data['entity_type'],
    //         'entity_id'  => $data['entity_id'],
    //         'icon' => $template->icon,
    //         'title' => $header,
    //         'description' => $description,
    //         'channel' => 'IN_APP',
    //         'triggered_at' => $data['triggered_at'] ?? null,
    //     ]);
    // }

    // /**
    //  * Schedule a notification for future delivery
    //  */
    // public static function scheduleInAppNotification(array $data)
    // {
    //     if (!self::validateNotificationData($data, true)) {
    //         return null;
    //     }

    //     return ScheduledNotification::create([
    //         'business_id' => $data['business_id'],
    //         'event_type' => $data['event_type'],
    //         'entity_type' => $data['entity_type'],
    //         'channel' => 'IN_APP',
    //         'status' => 'PENDING',
    //     ]);
    // }

    // /**
    //  * Process all pending scheduled notifications
    //  */
    // public static function processScheduledNotifications()
    // {
    //     $scheduledNotifications = ScheduledNotification::pending()->get();

    //     foreach ($scheduledNotifications as $schedule) {
    //         if (!$schedule instanceof ScheduledNotification) {
    //             continue; // safety check
    //         }

    //         $notificationData = [
    //             'business_id' => $schedule->business_id,
    //             'event_type' => $schedule->event_type,
    //             'entity_type' => $schedule->entity_type,
    //         ];

    //         try {
    //             $notification = self::createInAppNotification($notificationData);

    //             if ($notification instanceof Notification) {
    //                 $schedule->markAsSent();
    //             } else {
    //                 $schedule->markAsFailed();
    //             }
    //         } catch (\Exception $e) {
    //             Log::error("Failed to process scheduled notification: " . $e->getMessage(), [
    //                 'schedule_id' => $schedule->schedule_id
    //             ]);
    //             $schedule->markAsFailed();
    //         }
    //     }
    // }

    // /** Mark a notification as read */
    // public static function markAsRead(Notification $notification)
    // {
    //     $notification->update([
    //         'is_read' => true,
    //         'read_at' => now(),
    //     ]);
    // }

    // /** Mark all notifications as read for a business */
    // public static function markAllAsRead(string $businessId): int
    // {
    //     // Returns number of rows updated
    //     return Notification::where('business_id', $businessId)
    //         ->where('is_read', false)
    //         ->update([
    //             'is_read' => true,
    //             'read_at' => now()
    //         ]);
    // }


    // /** Get notifications for a business */
    // public static function getNotifications(string $businessId, int $limit = 50)
    // {
    //     return Notification::where('business_id', $businessId)
    //         ->orderBy('created_at', 'desc')
    //         ->limit($limit)
    //         ->get();
    // }

    // /** Get unread notifications count */
    // public static function getUnreadCount(string $businessId): int
    // {
    //     return Notification::where('business_id', $businessId)
    //         ->where('is_read', false)
    //         ->count();
    // }

    // /** Delete notification */
    // public static function deleteNotification(string $notificationId): bool
    // {
    //     $notification = Notification::find($notificationId);
    //     if ($notification) return $notification->delete();
    //     return false;
    // }

    // /** Validate notification input data */
    // private static function validateNotificationData(array $data, bool $isScheduled = false)
    // {
    //     $rules = [
    //         'business_id' => 'required|uuid',
    //         'event_type' => 'required|string',
    //         'entity_type' => 'required|string',
    //     ];

    //     if ($isScheduled) {
    //         $rules['scheduled_for'] = 'required|date|after_or_equal:now';
    //     }

    //     $validator = Validator::make($data, $rules);
    //     return $validator->passes();
    // }

    // /** Check duplicate notification */
    // private static function isDuplicateNotification(array $data): bool
    // {
    //     return Notification::where('event_type', $data['event_type'])
    //         ->where('invoice_preference_id', $data['invoice_preference_id'])
    //         ->where('business_id', $data['business_id'])
    //         ->exists();
    // }

}
