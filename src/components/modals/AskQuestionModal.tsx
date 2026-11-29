import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, Info } from "lucide-react";
import TradeCombobox from "@/components/taxonomy/TradeCombobox";
import { toast } from "@/hooks/use-toast";
import { useCreateQuestion } from "@/api/questions";
import { useAuth } from "@/hooks/useAuth";

interface AskQuestionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pre-selected trade (optional, D28) */
  initialTrade?: string;
  /** Service to tag the question with when no trade is picked */
  initialService?: string;
}

const AskQuestionModal = ({
  open,
  onOpenChange,
  initialTrade = "",
  initialService,
}: AskQuestionModalProps) => {
  const { user, isTradesperson } = useAuth();
  const navigate = useNavigate();
  const createQuestionMutation = useCreateQuestion();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [trade, setTrade] = useState(initialTrade);
  const [hideName, setHideName] = useState(false);
  const MAX_TITLE = 100;

  useEffect(() => {
    setTrade(initialTrade);
  }, [initialTrade, open]);

  // Reset form on close
  useEffect(() => {
    if (!open) {
      setTitle("");
      setBody("");
      setHideName(false);
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      toast({
        title: "Please fill in the title and question fields.",
        variant: "destructive",
      });
      return;
    }
    if (!user) {
      toast({
        title: "You must be logged in to ask a question.",
        variant: "destructive",
      });
      return;
    }

    createQuestionMutation.mutate(
      {
        title: title.trim(),
        body: body.trim(),
        hideAuthorName: hideName,
        ...(trade ? { tradeSlug: trade } : { serviceSlug: initialService || undefined }),
      },
      {
        onSuccess: (data) => {
          onOpenChange(false);
          toast({ title: "Question posted!" });
          navigate(`/questions/${data.id}`);
        },
        onError: () => {
          toast({
            title: "Failed to post question. Please try again.",
            variant: "destructive",
          });
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl px-6 py-8 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold mb-2">
            Ask a question
          </DialogTitle>
        </DialogHeader>

        {/* Tradesperson guard */}
        {isTradesperson && (
          <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <p>
              As a tradesperson, your role on The Builder Network is to answer
              questions and provide expert advice to homeowners. Only homeowners
              may submit questions. If you have a query, please contact our
              support team.
            </p>
          </div>
        )}

        {/* Not logged in */}
        {!user && !isTradesperson && (
          <div className="space-y-4 text-center py-4">
            <p className="text-muted-foreground text-sm">
              You must be logged in as a homeowner to ask a question.
            </p>
            <Button
              onClick={() => {
                onOpenChange(false);
                navigate("/");
              }}
            >
              Log In
            </Button>
          </div>
        )}

        {/* Homeowner form */}
        {user && !isTradesperson && (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="ask-question-trade" className="text-sm font-medium block mb-2">
                Trade <span className="font-normal text-muted-foreground">(optional)</span>
              </label>
              <TradeCombobox
                id="ask-question-trade"
                value={trade}
                onChange={setTrade}
                placeholder="Which trade is your question about?"
                clearLabel="No specific trade"
                triggerClassName=""
              />
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value.slice(0, MAX_TITLE))}
                maxLength={MAX_TITLE}
                placeholder="E.g. How do I fix a leaking radiator?"
              />
              <p className="text-xs text-muted-foreground mt-1.5">
                Characters remaining: {MAX_TITLE - title.length}  
              </p>
            </div>

            <div>
              <label className="text-sm font-medium block mb-2">Question</label>
              <Textarea
                rows={6}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Describe your question in detail..."
              />
            </div>

            <div className="flex items-center gap-2">
              <Checkbox
                id="hide-name"
                checked={hideName}
                onCheckedChange={(v) => setHideName(v === true)}
              />
              <label htmlFor="hide-name" className="text-sm">
                Hide my name{" "}
                <span className="text-muted-foreground">
                  (shown as "Anonymous" to everyone else)
                </span>
              </label>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={
                createQuestionMutation.isPending ||
                !title.trim() ||
                !body.trim()
              }
            >
              {createQuestionMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-1 animate-spin" /> Submitting…
                </>
              ) : (
                "Submit"
              )}
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AskQuestionModal;
