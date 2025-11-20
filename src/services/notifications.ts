
import { supabase } from '@/integrations/supabase/client';

// Define the Notification type
export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  link?: string;
  is_read: boolean;
  created_at: string;
  type: string;
  reference_id?: string;
}

// Create a notification for a non-conformity
export const createNonConformityNotification = async (
  userId: string,
  nonConformityId: string,
  nonConformityCode: string,
  message: string,
  type: string
) => {
  try {
    console.log("Creating notification:", {
      userId,
      nonConformityId,
      nonConformityCode,
      message,
      type
    });
    
    const notification = {
      user_id: userId,
      title: `Não Conformidade ${nonConformityCode}`,
      message: message,
      link: `/non-conformities?id=${nonConformityId}`,
      is_read: false,
      type: type,
      reference_id: nonConformityId
    };
    
    // First check if this notification already exists to avoid duplicates
    const { data: existingNotifications, error: checkError } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .eq('reference_id', nonConformityId)
      .eq('type', type)
      .eq('is_read', false);
      
    if (checkError) {
      console.error("Error checking existing notifications:", checkError);
    } else if (existingNotifications && existingNotifications.length > 0) {
      console.log("Notification already exists, skipping creation");
      return true;
    }
    
    // Create the notification if it doesn't already exist
    const { error } = await supabase
      .from('notifications')
      .insert(notification);
      
    if (error) {
      console.error("Error creating notification:", error);
      throw error;
    }
    
    console.log("Notification created successfully");
    return true;
  } catch (error) {
    console.error("Error in createNonConformityNotification:", error);
    return false;
  }
};

// Get notifications for a specific user
export const getUserNotifications = async (userId: string): Promise<Notification[]> => {
  try {
    console.log("Fetching notifications for user:", userId);
    
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20);
      
    if (error) {
      console.error("Error fetching notifications:", error);
      return [];
    }
    
    console.log("Retrieved notifications:", data?.length || 0);
    return data as Notification[] || [];
  } catch (error) {
    console.error("Error in getUserNotifications:", error);
    return [];
  }
};

// Count unread notifications for a user
export const countUnreadNotifications = async (userId: string): Promise<number> => {
  try {
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);
      
    if (error) {
      console.error("Error counting unread notifications:", error);
      return 0;
    }
    
    return count || 0;
  } catch (error) {
    console.error("Error in countUnreadNotifications:", error);
    return 0;
  }
};

// Mark a notification as read
export const markNotificationAsRead = async (notificationId: string) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId);
      
    if (error) {
      console.error("Error marking notification as read:", error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error("Error in markNotificationAsRead:", error);
    return false;
  }
};

// Mark all notifications as read for a user
export const markAllNotificationsAsRead = async (userId: string) => {
  try {
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId)
      .eq('is_read', false);
      
    if (error) {
      console.error("Error marking all notifications as read:", error);
      return false;
    }
    
    return true;
  } catch (error) {
    console.error("Error in markAllNotificationsAsRead:", error);
    return false;
  }
};
