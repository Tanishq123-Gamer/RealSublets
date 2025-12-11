import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { chats, messages } from '@/lib/backend';
import { Chat, Message, ChatCloseRequest } from '@/lib/types';
import { Header } from '@/components/Header';
import { 
  Card, 
  CardContent, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { ThreeDotsLoader } from '@/components/ui/three-dots-loader';
import {
  MessageSquare,
  Send,
  User,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock
} from 'lucide-react';

export default function Messages() {
  const { toast } = useToast();
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [myChats, setMyChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingChats, setLoadingChats] = useState(true);
  const [sending, setSending] = useState(false);
  const [closeRequests, setCloseRequests] = useState<ChatCloseRequest[]>([]);
  const [loadingCloseRequests, setLoadingCloseRequests] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load user's chats
  useEffect(() => {
    const loadChats = async () => {
      if (!user) return;
      
      setLoadingChats(true);
      try {
        const userChats = await chats.getByUser(user.id);
        setMyChats(userChats);
        
        // Auto-select first chat if none selected
        if (!selectedChat && userChats.length > 0) {
          setSelectedChat(userChats[0]);
        }
      } catch (error) {
        console.error('Error loading chats:', error);
        toast({
          title: 'Error',
          description: 'Failed to load chats',
          variant: 'destructive',
        } as any);
      } finally {
        setLoadingChats(false);
      }
    };

    loadChats();
  }, [user]);

  // Load messages for selected chat
  useEffect(() => {
    const loadMessages = async () => {
      if (!selectedChat) return;
      
      try {
        const chatMessages = await messages.getByChatId(selectedChat.id);
        setChatMessages(chatMessages);
      } catch (error) {
        console.error('Error loading messages:', error);
        toast({
          title: 'Error',
          description: 'Failed to load messages',
          variant: 'destructive',
        } as any);
      }
    };

    // Load initially
    loadMessages();

    // Set up interval for auto-refresh if a chat is selected
    let messageInterval: NodeJS.Timeout | null = null;
    if (selectedChat) {
      messageInterval = setInterval(loadMessages, 5000);
    }

    // Clean up interval on unmount or when chat selection changes
    return () => {
      if (messageInterval) {
        clearInterval(messageInterval);
      }
    };
  }, [selectedChat]);

  // Load close requests when a chat is selected
  useEffect(() => {
    const loadCloseRequests = async () => {
      if (!selectedChat) return;
      
      setLoadingCloseRequests(true);
      try {
        const requests = await chats.getCloseRequests(selectedChat.id);
        setCloseRequests(requests);
      } catch (error) {
        console.error('Error loading close requests:', error);
      } finally {
        setLoadingCloseRequests(false);
      }
    };

    loadCloseRequests();
  }, [selectedChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat || !user) return;

    setSending(true);
    try {
      const message = await messages.send(
        selectedChat.id,
        user.id,
        user.name,
        newMessage
      );
      
      setChatMessages([...chatMessages, message]);
      setNewMessage('');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to send message',
        variant: 'destructive',
      } as any);
    } finally {
      setSending(false);
    }
  };

  const handleRequestClose = async () => {
    if (!selectedChat || !user) return;
    
    try {
      const closeRequest = await chats.requestClose(selectedChat.id);
      setCloseRequests([...closeRequests, closeRequest]);
      
      toast({
        title: 'Request Sent',
        description: 'Your request to close the chat has been sent.',
      } as any);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to request chat closure',
        variant: 'destructive',
      } as any);
    }
  };

  const handleAcceptCloseRequest = async (requestId: string) => {
    if (!selectedChat) return;
    
    try {
      const result = await chats.acceptCloseRequest(requestId);
      if (result.success && result.closeRequest) {
        // Update the close requests list
        setCloseRequests(closeRequests.map(req => 
          req.id === requestId ? result.closeRequest! : req
        ));
        
        // If the request was fully accepted, update the chat status
        if (result.closeRequest.status === 'accepted') {
          const updatedChat = await chats.getById(selectedChat.id);
          if (updatedChat) {
            setSelectedChat(updatedChat);
            setMyChats(myChats.map(chat => 
              chat.id === updatedChat.id ? updatedChat : chat
            ));
          }
          toast({
            title: 'Chat Closed',
            description: 'The chat has been closed by mutual agreement.',
          } as any);
        } else {
          toast({
            title: 'Request Accepted',
            description: 'You have accepted the close request. Waiting for the other party to confirm.',
          } as any);
        }
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to accept close request',
        variant: 'destructive',
      } as any);
    }
  };

  const handleAcceptClient = async () => {
    if (!selectedChat || !user) return;
    
    try {
      const result = await chats.acceptClient(selectedChat.id);
      if (result.success) {
        // Refresh the chat data
        const updatedChat = await chats.getById(selectedChat.id);
        if (updatedChat) {
          setSelectedChat(updatedChat);
          setMyChats(myChats.map(chat => 
            chat.id === updatedChat.id ? updatedChat : chat
          ));
        }
        
        toast({
          title: 'Client Accepted',
          description: 'You have accepted this tenant as your client.',
        } as any);
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to accept client',
        variant: 'destructive',
      } as any);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <ThreeDotsLoader />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-20 text-center">
          <p className="text-lg font-medium">Please log in to view your messages</p>
          <Button className="mt-4" onClick={() => navigate('/auth')}>
            Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Messages</h1>
          <p className="text-muted-foreground">
            Communicate with property owners and tenants
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Chat List */}
          <div className="lg:col-span-1">
            <Card className="h-[600px] border-2">
              <CardHeader>
                <CardTitle>Your Chats</CardTitle>
              </CardHeader>
              <CardContent className="h-[calc(100%-60px)] overflow-y-auto p-0">
                {loadingChats ? (
                  <div className="flex items-center justify-center py-10">
                    <ThreeDotsLoader />
                  </div>
                ) : myChats.length === 0 ? (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-muted-foreground">No chats found</p>
                  </div>
                ) : (
                  <div className="divide-y">
                    {myChats.map((chat) => {
                      const otherName = 
                        user.id === chat.ownerId ? chat.tenantName : chat.ownerName;
                      
                      // Calculate days left until expiration
                      const daysLeft = Math.ceil(
                        (new Date(chat.expiresAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
                      );

                      return (
                        <button
                          key={chat.id}
                          onClick={() => setSelectedChat(chat)}
                          className={`w-full p-4 text-left transition-colors hover:bg-secondary ${
                            selectedChat?.id === chat.id ? 'bg-secondary' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium">{otherName}</p>
                              <p className="text-sm text-muted-foreground">
                                {chat.propertyTitle}
                              </p>
                            </div>
                            {chat.status === 'active' && daysLeft <= 3 && (
                              <Badge variant="destructive" className="text-xs">
                                {daysLeft}d left
                              </Badge>
                            )}
                            {chat.clientAccepted && (
                              <Badge className="text-xs">Finalized</Badge>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Chat Window */}
          <div className="lg:col-span-2">
            {selectedChat ? (
              <Card className="flex h-[600px] flex-col border-2">
                {/* Chat Header */}
                <CardHeader className="border-b-2 border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center bg-secondary">
                        <User className="h-5 w-5" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">
                          {user?.id === selectedChat.ownerId
                            ? selectedChat.tenantName
                            : selectedChat.ownerName}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {selectedChat.propertyTitle}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {selectedChat.clientAccepted ? (
                        <Badge>
                          <CheckCircle className="mr-1 h-3 w-3" />
                          Finalized
                        </Badge>
                      ) : (
                        <>
                          {selectedChat.status === 'active' && (
                            <Badge variant="secondary">Active</Badge>
                          )}
                          {selectedChat.status === 'expired' && (
                            <Badge variant="destructive">Expired</Badge>
                          )}
                          {selectedChat.status === 'closed' && (
                            <Badge className="bg-red-500">Occupied</Badge>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>

                {/* Messages Area */}
                <CardContent className="flex-1 overflow-y-auto p-4">
                  <div className="space-y-4">
                    {chatMessages.map((message) => (
                      <div
                        key={message.id}
                        className={`flex ${
                          message.senderId === user?.id ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <div
                          className={`max-w-xs rounded-lg px-4 py-2 ${
                            message.senderId === user?.id
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary'
                          }`}
                        >
                          <p className="text-sm">{message.content}</p>
                          <p
                            className={`mt-1 text-xs ${
                              message.senderId === user?.id
                                ? 'text-primary-foreground/70'
                                : 'text-muted-foreground'
                            }`}
                          >
                            {new Date(message.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                    <div ref={messagesEndRef} />
                  </div>
                </CardContent>

                {/* Close Requests Section */}
                {closeRequests.length > 0 && (
                  <div className="border-b-2 border-border bg-secondary/10 p-3">
                    <div className="space-y-2">
                      <h4 className="text-sm font-semibold">Close Requests</h4>
                      {closeRequests.map(request => (
                        <div 
                          key={request.id} 
                          className="flex items-center justify-between rounded-md bg-secondary p-2 text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>
                              {request.requesterRole === 'owner' ? selectedChat.ownerName : selectedChat.tenantName} 
                              requested to close this chat
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            {request.status === 'pending' ? (
                              <>
                                {request.requesterId !== user.id && (
                                  <Button 
                                    size="sm" 
                                    onClick={() => handleAcceptCloseRequest(request.id)}
                                  >
                                    Accept
                                  </Button>
                                )}
                                {request.requesterId === user.id && (
                                  <Badge variant="secondary">Waiting for response</Badge>
                                )}
                              </>
                            ) : request.status === 'accepted' ? (
                              <Badge className="bg-green-500">Accepted</Badge>
                            ) : (
                              <Badge variant="destructive">Rejected</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Message Input */}
                <CardFooter className="border-t-2 border-border p-4">
                  <form onSubmit={handleSendMessage} className="flex w-full gap-2">
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type your message..."
                      disabled={sending || selectedChat.status !== 'active'}
                    />
                    <Button 
                      type="submit" 
                      disabled={sending || !newMessage.trim() || selectedChat.status !== 'active'}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </form>
                </CardFooter>

                {/* Action Buttons */}
                {selectedChat.status === 'active' && (
                  <div className="border-t-2 border-border p-4">
                    <div className="flex flex-wrap gap-2">
                      <Button 
                        onClick={handleRequestClose}
                        variant="outline"
                        disabled={closeRequests.some(req => req.requesterId === user?.id && req.status === 'pending')}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Request to Close Chat
                      </Button>
                      {user?.role === 'owner' && !selectedChat.clientAccepted && (
                        <Button size="sm" onClick={handleAcceptClient}>
                          Accept as Client
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            ) : (
              <Card className="flex h-[600px] items-center justify-center border-2">
                <div className="text-center">
                  <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-medium">No chat selected</h3>
                  <p className="text-muted-foreground">
                    Select a chat from the list to start messaging
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}