import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import ChatAssistant from '@/components/ChatAssistant';
import { useAuth } from '@/context/AuthContext';
import { apiFetch, type SupportCategory, type SupportTicket } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  CheckCircle2,
  Clock,
  Headphones,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { toast } from 'sonner';

const CATEGORY_LABELS: Record<SupportCategory, string> = {
  rescue_issue: 'Rescue / Dispatch Issue',
  billing_refund: 'Billing & Refund',
  provider_feedback: 'Service Provider Feedback',
  account_access: 'Account & JWT Login Help',
  safety_sos: 'Safety / SOS Escalation',
  general: 'General Inquiry',
};

const FAQS = [
  {
    q: 'How fast does a Rapid Rescue helper arrive?',
    a: 'Average dispatch arrival across Hyderabad (Madhapur, Hitech City, Gachibowli, Banjara Hills, Jubilee Hills) is 10–25 minutes depending on traffic and service type.',
  },
  {
    q: 'Are roadside service prices fixed or hidden?',
    a: 'Base dispatch & service rates (₹100–₹500) are shown upfront before you confirm. Any replacement parts or extra fuel liters are billed transparently with a digital GST receipt.',
  },
  {
    q: 'How do I request a refund or dispute a charge?',
    a: 'Submit a ticket under "Billing & Refund" on this page with your request details. Verified refund claims are processed back to your original payment method within 3–5 business days.',
  },
  {
    q: 'What happens when I press SOS Emergency?',
    a: 'SOS requests jump to the top of our certified provider dispatch queue and notify our 24/7 Hyderabad safety desk immediately.',
  },
  {
    q: 'Do Customer and Service Provider accounts use separate portals?',
    a: 'Yes. Rapid Rescue enforces role-based JWT authentication so customers and service providers have dedicated login portals and permissions.',
  },
];

const CustomerCare = () => {
  const { user } = useAuth();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [category, setCategory] = useState<SupportCategory>('general');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone);
    }
  }, [user]);

  const loadTickets = useCallback(async () => {
    if (!user) {
      setTickets([]);
      return;
    }
    setLoadingTickets(true);
    try {
      const data = await apiFetch<{ tickets: SupportTicket[] }>('/api/support');
      setTickets(data.tickets);
    } catch {
      // Ignore silent load errors when unauthenticated
    } finally {
      setLoadingTickets(false);
    }
  }, [user]);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await apiFetch<{ ticket: SupportTicket }>('/api/support', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          phone,
          category,
          subject,
          message,
        }),
      });
      setTickets((prev) => [data.ticket, ...prev]);
      setSubject('');
      setMessage('');
      toast.success(`Support ticket ${data.ticket.ticketNumber} created!`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to submit ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReply = async (ticketId: string) => {
    const replyText = replyDrafts[ticketId]?.trim();
    if (!replyText) return;
    try {
      const data = await apiFetch<{ ticket: SupportTicket }>('/api/support', {
        method: 'PATCH',
        body: JSON.stringify({ id: ticketId, replyText }),
      });
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? data.ticket : t)));
      setReplyDrafts((prev) => ({ ...prev, [ticketId]: '' }));
      toast.success('Follow-up added to ticket.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to send reply.');
    }
  };

  const handleResolveTicket = async (ticketId: string) => {
    try {
      const data = await apiFetch<{ ticket: SupportTicket }>('/api/support', {
        method: 'PATCH',
        body: JSON.stringify({ id: ticketId, status: 'resolved' }),
      });
      setTickets((prev) => prev.map((t) => (t.id === ticketId ? data.ticket : t)));
      toast.success('Ticket marked as resolved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to resolve ticket.');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="bg-gradient-to-r from-primary to-secondary text-white py-12">
        <div className="container mx-auto px-4 text-center space-y-3">
          <Badge variant="outline" className="text-white border-white/50 gap-1.5">
            <Headphones className="w-3.5 h-3.5" />
            24/7 Hyderabad Roadside Support Desk
          </Badge>
          <h1 className="text-4xl font-bold">Rapid Rescue Customer Care</h1>
          <p className="text-white/90 max-w-2xl mx-auto">
            Immediate help with active dispatches, billing & refunds, provider feedback, and account access.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Direct Contact Channels */}
        <div className="grid md:grid-cols-3 gap-4">
          <Card className="border-primary/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2 text-primary">
                <ShieldAlert className="w-5 h-5" />
                24/7 Emergency SOS Helpline
              </CardTitle>
              <CardDescription>Stranded or unsafe? Call immediately</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="tel:18001089911" className="text-2xl font-bold hover:underline">
                1800-108-9911
              </a>
              <p className="text-xs text-muted-foreground mt-1">Toll-free across Telangana & India</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2 text-secondary">
                <Phone className="w-5 h-5" />
                Customer & Partner Desk
              </CardTitle>
              <CardDescription>Billing, ETAs, and dispatch support</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="tel:+914048902200" className="text-2xl font-bold hover:underline">
                +91 40 4890 2200
              </a>
              <p className="text-xs text-muted-foreground mt-1">Average wait time under 45 seconds</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                Email Support
              </CardTitle>
              <CardDescription>Invoices, claims, and escalations</CardDescription>
            </CardHeader>
            <CardContent>
              <a href="mailto:care@rapidrescue.in" className="text-xl font-bold hover:underline">
                care@rapidrescue.in
              </a>
              <p className="text-xs text-muted-foreground mt-1">Response SLA: under 15 minutes</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="tickets" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 max-w-xl">
            <TabsTrigger value="tickets">Support Tickets</TabsTrigger>
            <TabsTrigger value="assistant">Live AI Care</TabsTrigger>
            <TabsTrigger value="faq">FAQs</TabsTrigger>
          </TabsList>

          <TabsContent value="tickets" className="grid lg:grid-cols-2 gap-6 items-start">
            {/* Submit Ticket Form */}
            <Card>
              <CardHeader>
                <CardTitle>Raise a Customer Care Ticket</CardTitle>
                <CardDescription>
                  {user
                    ? `Signed in as ${user.name} (${user.role}). Ticket links directly to your account.`
                    : 'Submit as a guest or sign in for full ticket history tracking.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitTicket} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="care-name">Your Name</Label>
                      <Input
                        id="care-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Full name"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="care-phone">Phone Number</Label>
                      <Input
                        id="care-phone"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="care-email">Email</Label>
                      <Input
                        id="care-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Issue Category</Label>
                      <Select value={category} onValueChange={(v) => setCategory(v as SupportCategory)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(Object.keys(CATEGORY_LABELS) as SupportCategory[]).map((key) => (
                            <SelectItem key={key} value={key}>
                              {CATEGORY_LABELS[key]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="care-subject">Subject</Label>
                    <Input
                      id="care-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="Brief summary of your issue"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="care-message">Message</Label>
                    <Textarea
                      id="care-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your request ID, location, or how we can help..."
                      required
                    />
                  </div>

                  <Button type="submit" variant="hero" className="w-full" disabled={submitting}>
                    {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Submit Support Ticket
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Ticket History & Follow-up */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Your Support Tickets</h2>
                {!user && (
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/login/customer">Sign in to view saved tickets</Link>
                  </Button>
                )}
              </div>

              {loadingTickets ? (
                <Card>
                  <CardContent className="p-8 flex items-center justify-center gap-2 text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading support tickets...
                  </CardContent>
                </Card>
              ) : tickets.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center text-muted-foreground space-y-2">
                    <MessageSquare className="w-8 h-8 mx-auto opacity-50" />
                    <p>No active support tickets found for this session.</p>
                    <p className="text-xs">Submit a ticket on the left to start tracking immediately.</p>
                  </CardContent>
                </Card>
              ) : (
                tickets.map((ticket) => (
                  <Card key={ticket.id}>
                    <CardHeader className="pb-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{ticket.ticketNumber}</Badge>
                          <Badge
                            variant={ticket.status === 'resolved' ? 'secondary' : 'default'}
                            className={ticket.status === 'resolved' ? 'text-success' : ''}
                          >
                            {ticket.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(ticket.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <CardTitle className="text-base pt-1">{ticket.subject}</CardTitle>
                      <CardDescription>{CATEGORY_LABELS[ticket.category]}</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <p className="text-sm bg-muted/60 p-3 rounded-md">{ticket.message}</p>

                      {ticket.replies.length > 0 && (
                        <div className="space-y-2">
                          {ticket.replies.map((reply) => (
                            <div
                              key={reply.id}
                              className={`text-xs p-2.5 rounded-md border ${
                                reply.sender === 'agent' ? 'bg-secondary/10 border-secondary/30' : 'bg-card'
                              }`}
                            >
                              <div className="font-semibold mb-0.5">{reply.author}</div>
                              <p>{reply.text}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {ticket.status !== 'resolved' && (
                        <div className="flex flex-col sm:flex-row gap-2 pt-1">
                          <Input
                            placeholder="Add a follow-up message..."
                            value={replyDrafts[ticket.id] || ''}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({ ...prev, [ticket.id]: e.target.value }))
                            }
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleSendReply(ticket.id)}
                              disabled={!replyDrafts[ticket.id]?.trim()}
                            >
                              <Send className="w-3.5 h-3.5 mr-1" />
                              Reply
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => handleResolveTicket(ticket.id)}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                              Resolve
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="assistant" className="max-w-2xl mx-auto">
            <ChatAssistant />
          </TabsContent>

          <TabsContent value="faq" className="max-w-3xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle>Frequently Asked Questions</CardTitle>
                <CardDescription>Quick answers for customers and service providers</CardDescription>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {FAQS.map((item, idx) => (
                    <AccordionItem key={idx} value={`faq-${idx}`}>
                      <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">{item.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CustomerCare;
