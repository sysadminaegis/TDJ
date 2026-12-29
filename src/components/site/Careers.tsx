import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { submitJobApplication } from "@/lib/forms.functions";
import { applicationSchema } from "@/lib/forms.schema";

import { OPEN_APPLICATION, roleOptions, roles } from "./content";
import { SectionHeading } from "./Sections";

type FieldErrors = Partial<Record<"name" | "email" | "role" | "portfolioUrl" | "message", string>>;

const fieldMessages: Required<FieldErrors> = {
  name: "Please tell us your name.",
  email: "Please enter a valid email address.",
  role: "Please pick a role.",
  portfolioUrl: "Enter a full link, starting with http:// or https://.",
  message: "Tell us a little more, at least 20 characters.",
};

function ApplicationForm({ initialRole, onDone }: { initialRole: string; onDone: () => void }) {
  const submissionId = useRef<string | null>(null);
  const submit = useServerFn(submitJobApplication);
  const [role, setRole] = useState(initialRole);
  const [errors, setErrors] = useState<FieldErrors>({});
  const mutation = useMutation({ mutationFn: submit });
  const sent = mutation.data?.ok === true;
  const failed = mutation.isError || mutation.data?.ok === false;

  if (sent) {
    return (
      <div className="flex flex-col items-start gap-4 py-4" role="status">
        <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
        <h3 className="font-display text-4xl text-foreground">Application received</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Thank you for applying for {role}. Your application is safely with us.
        </p>
        <Button variant="gold" onClick={onDone}>
          Close
        </Button>
      </div>
    );
  }

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    const form = new FormData(event.currentTarget);
    const read = (key: string) => {
      const value = form.get(key);
      return typeof value === "string" ? value : "";
    };
    const parsed = applicationSchema.safeParse({
      name: read("name"),
      email: read("email"),
      role,
      portfolioUrl: read("portfolioUrl"),
      message: read("message"),
      trap: read("company"),
    });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0];
        if (
          key === "name" ||
          key === "email" ||
          key === "role" ||
          key === "portfolioUrl" ||
          key === "message"
        ) {
          next[key] = fieldMessages[key];
        }
      }
      setErrors(next);
      return;
    }
    setErrors({});
    submissionId.current ??= crypto.randomUUID();
    mutation.mutate({ data: { ...parsed.data, submissionId: submissionId.current } });
  };

  const errorText = (key: keyof FieldErrors) =>
    errors[key] ? (
      <p id={`apply-${key}-error`} className="text-xs font-medium text-destructive">
        {errors[key]}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="apply-name">Full name</Label>
          <Input
            id="apply-name"
            name="name"
            autoComplete="name"
            maxLength={120}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "apply-name-error" : undefined}
          />
          {errorText("name")}
        </div>
        <div className="grid gap-2">
          <Label htmlFor="apply-email">Email</Label>
          <Input
            id="apply-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={254}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "apply-email-error" : undefined}
          />
          {errorText("email")}
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="apply-role">Role</Label>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger id="apply-role" className="w-full">
            <SelectValue placeholder="Pick a role" />
          </SelectTrigger>
          <SelectContent>
            {roleOptions.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errorText("role")}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="apply-portfolio">
          Portfolio or CV link <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <Input
          id="apply-portfolio"
          name="portfolioUrl"
          type="url"
          inputMode="url"
          placeholder="https://"
          maxLength={500}
          aria-invalid={Boolean(errors.portfolioUrl)}
          aria-describedby={errors.portfolioUrl ? "apply-portfolioUrl-error" : undefined}
        />
        {errorText("portfolioUrl")}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="apply-message">Why you, why us?</Label>
        <Textarea
          id="apply-message"
          name="message"
          rows={5}
          maxLength={4000}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "apply-message-error" : undefined}
        />
        {errorText("message")}
      </div>

      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="apply-company">Company</label>
        <input id="apply-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {failed ? (
        <p role="alert" className="text-sm font-medium text-destructive">
          We could not send your application. Please try again in a moment.
        </p>
      ) : null}

      <Button type="submit" variant="gold" size="xl" disabled={mutation.isPending}>
        {mutation.isPending ? (
          <>
            <Loader2 className="animate-spin" /> Sending
          </>
        ) : (
          "Send application"
        )}
      </Button>
    </form>
  );
}

export function Careers() {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<string>(OPEN_APPLICATION);

  const apply = (nextRole: string) => {
    setRole(nextRole);
    setOpen(true);
  };

  return (
    <section id="careers" className="scroll-mt-20 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionHeading eyebrow="Careers" title="Join the" accent="troupe.">
          We are hiring people who care about how a jump feels and why a joke lands. Pick a role
          below, or send an open application if you do not see your seat yet.
        </SectionHeading>

        <ul className="mt-14 border-t border-border">
          {roles.map((item) => (
            <li key={item.title} className="border-b border-border">
              <button
                type="button"
                onClick={() => apply(item.title)}
                aria-label={`Apply for ${item.title}`}
                className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 py-7 text-left transition-colors hover:bg-card focus-visible:bg-card focus-visible:outline-hidden sm:px-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,1fr)_auto]"
              >
                <span className="font-display min-w-0 text-3xl text-foreground transition-colors group-hover:text-primary sm:text-4xl">
                  {item.title}
                </span>
                <span className="col-start-1 text-xs font-bold uppercase tracking-[0.2em] text-primary lg:col-start-auto">
                  {item.team}
                </span>
                <span className="col-start-2 row-span-2 row-start-1 flex size-12 shrink-0 items-center justify-center border border-border text-foreground transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground lg:col-start-auto lg:row-span-1 lg:row-start-auto">
                  <ArrowUpRight className="size-5" aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col items-start gap-5 border border-border bg-card p-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h3 className="font-display text-3xl text-foreground">Don't see your role?</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Tell us what you do best. We read every application.
            </p>
          </div>
          <Button variant="crimson" size="xl" onClick={() => apply(OPEN_APPLICATION)}>
            Send an open application
          </Button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92svh] overflow-y-auto border-border bg-card sm:max-w-xl">
          <DialogHeader>
            <p className="eyebrow">Apply</p>
            <DialogTitle className="font-display text-4xl font-extrabold">Take the stage</DialogTitle>
            <DialogDescription>
              A few lines about you and a link to your work is all we need to start.
            </DialogDescription>
          </DialogHeader>
          {open ? <ApplicationForm key={role} initialRole={role} onDone={() => setOpen(false)} /> : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
