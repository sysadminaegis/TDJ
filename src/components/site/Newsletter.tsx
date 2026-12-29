import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeToNewsletter } from "@/lib/forms.functions";
import { subscribeSchema } from "@/lib/forms.schema";

import { JesterMark } from "./JesterMark";

export function Newsletter() {
  const subscribe = useServerFn(subscribeToNewsletter);
  const mutation = useMutation({ mutationFn: subscribe });
  const [invalid, setInvalid] = useState(false);
  const done = mutation.data?.ok === true;
  const failed = mutation.isError || mutation.data?.ok === false;

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    const form = new FormData(event.currentTarget);
    const email = form.get("email");
    const trap = form.get("company");
    const parsed = subscribeSchema.safeParse({
      email: typeof email === "string" ? email : "",
      trap: typeof trap === "string" ? trap : "",
    });
    if (!parsed.success) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    mutation.mutate({ data: parsed.data });
  };

  return (
    <section id="newsletter" className="scroll-mt-20 px-5 pb-24 sm:px-8 sm:pb-32">
      <div className="bg-harlequin shadow-deep relative mx-auto max-w-7xl overflow-hidden border border-crimson-bright/40 bg-accent px-6 py-16 sm:px-14 sm:py-20">
        <JesterMark className="absolute -right-10 -top-10 size-64 rotate-12 opacity-15" />
        <div className="relative grid gap-10 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="eyebrow">Mailing list</p>
            <h2 className="font-display mt-4 text-[clamp(2.8rem,7vw,5.5rem)] text-accent-foreground">
              Get the first{" "}
              <span className="font-serif font-normal normal-case italic tracking-normal text-primary">
                laugh.
              </span>
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-accent-foreground/85">
              Reveals, playtest invites and behind-the-curtain notes from the studio, sent only when
              we have something worth your time.
            </p>
          </div>

          {done ? (
            <div role="status" className="flex items-start gap-4 border border-ivory/30 bg-navy-deep/60 p-6">
              <CheckCircle2 className="mt-0.5 size-7 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="font-display text-3xl text-foreground">Check your inbox</p>
                <p className="mt-2 text-sm text-foreground/80">
                  New subscribers will receive a link to confirm their email address.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <label htmlFor="newsletter-email" className="text-xs font-bold uppercase tracking-[0.2em]">
                Your email
              </label>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <Input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  maxLength={254}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? "newsletter-error" : undefined}
                  className="h-13 border-ivory/40 bg-navy-deep/70 text-base placeholder:text-foreground/45"
                />
                <Button type="submit" variant="gold" size="xl" disabled={mutation.isPending}>
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="animate-spin" /> Joining
                    </>
                  ) : (
                    "Join the list"
                  )}
                </Button>
              </div>
              <div className="absolute -left-[9999px]" aria-hidden="true">
                <label htmlFor="newsletter-company">Company</label>
                <input id="newsletter-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
              </div>
              {invalid ? (
                <p id="newsletter-error" className="mt-3 text-sm font-semibold text-ivory">
                  Please enter a valid email address.
                </p>
              ) : null}
              {failed ? (
                <p role="alert" className="mt-3 text-sm font-semibold text-ivory">
                  We could not add you just now. Please try again in a moment.
                </p>
              ) : null}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
