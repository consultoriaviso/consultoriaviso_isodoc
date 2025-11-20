
import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useAuth } from '@/providers/AuthProvider';
import { 
  getUserNotifications, 
  markNotificationAsRead, 
  markAllNotificationsAsRead,
  Notification, 
  countUnreadNotifications 
} from '@/services/notifications';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';

export const NotificationIndicator = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { session } = useAuth();
  const navigate = useNavigate();
  
  useEffect(() => {
    if (session?.user_id) {
      fetchNotifications();
      
      // Set up polling to check for new notifications
      const intervalId = setInterval(fetchUnreadCount, 30000); // Check every 30 seconds
      
      return () => clearInterval(intervalId);
    }
  }, [session?.user_id]);
  
  const fetchNotifications = async () => {
    if (!session?.user_id) return;
    
    setIsLoading(true);
    try {
      const data = await getUserNotifications(session.user_id);
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.is_read).length);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const fetchUnreadCount = async () => {
    if (!session?.user_id) return;
    
    try {
      const count = await countUnreadNotifications(session.user_id);
      setUnreadCount(count);
    } catch (error) {
      console.error("Error counting unread notifications:", error);
    }
  };
  
  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read
    if (!notification.is_read) {
      try {
        await markNotificationAsRead(notification.id);
        setNotifications(prev => 
          prev.map(n => n.id === notification.id ? { ...n, is_read: true } : n)
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      } catch (error) {
        console.error("Error marking notification as read:", error);
      }
    }
    
    // Navigate to the link if present
    if (notification.link) {
      // Extract tab from link if it exists
      const url = new URL(notification.link, window.location.origin);
      const tabParam = url.searchParams.get('tab');
      
      setIsOpen(false); // Close popover before navigation
      
      // Navigate to the appropriate link
      navigate(notification.link);
    }
  };
  
  const handleMarkAllAsRead = async () => {
    if (!session?.user_id) return;
    
    try {
      await markAllNotificationsAsRead(session.user_id);
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error("Error marking all notifications as read:", error);
    }
  };
  
  if (!session) return null;
  
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs text-destructive-foreground">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="font-medium px-4 py-2 border-b flex justify-between items-center">
          <span>Notificações</span>
          {unreadCount > 0 && (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-xs h-7"
              onClick={handleMarkAllAsRead}
            >
              Marcar todas como lidas
            </Button>
          )}
        </div>
        <div className="max-h-[300px] overflow-y-auto">
          {isLoading ? (
            <div className="py-4 px-3 text-center text-muted-foreground">
              Carregando...
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-4 px-3 text-center text-muted-foreground">
              Nenhuma notificação
            </div>
          ) : (
            notifications.map((notification) => (
              <div 
                key={notification.id}
                className={`px-4 py-3 border-b last:border-b-0 cursor-pointer hover:bg-muted transition-colors ${
                  !notification.is_read ? 'bg-muted/50' : ''
                }`}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-medium text-sm">
                    {notification.title}
                    {!notification.is_read && (
                      <Badge className="ml-2 py-0 px-1 h-2 bg-blue-500"></Badge>
                    )}
                  </h4>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(notification.created_at), "dd/MM HH:mm", { locale: ptBR })}
                  </span>
                </div>
                <p className="text-sm mt-1">{notification.message}</p>
              </div>
            ))
          )}
        </div>
        <div className="px-4 py-2 border-t text-center">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs"
            onClick={fetchNotifications}
          >
            Atualizar
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
