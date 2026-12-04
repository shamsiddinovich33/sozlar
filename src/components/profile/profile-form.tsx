"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { updateProfile } from "@/app/(app)/profile/actions";
import { AuthAlert } from "@/components/auth/auth-alert";
import { AuthInput, type HintTone } from "@/components/auth/auth-input";
import { Button } from "@/components/ui/button";
import { Form, FormField } from "@/components/ui/form";
import { usernameSchema } from "@/lib/validators/auth";
import { profileSchema, type ProfileInput } from "@/lib/validators/profile";
import { useTranslations } from "next-intl";

/** Username hint: neutral while unchanged, then green/red by the existing rules. */
function usernameTone(value: string, initial: string): HintTone {
  if (!value || value === initial) return "neutral";
  return usernameSchema.safeParse(value).success ? "valid" : "invalid";
}

/** Disabled save buttons look grey, so "nothing to save" is obvious. */
export const saveButtonClass =
  "disabled:bg-white/[0.08] disabled:text-lingrow-subtle disabled:opacity-100";

export function ProfileForm({ defaults }: { defaults: ProfileInput }) {
  const t = useTranslations("profile");
  const ta = useTranslations("auth");
  const tc = useTranslations("common");
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const form = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: defaults,
  });
  const dirty = form.formState.isDirty;
  const username = form.watch("username");

  function onSubmit(values: ProfileInput) {
    setFormError(null);
    startTransition(async () => {
      const result = await updateProfile(values);
      if (result.ok) {
        toast.success(t("saved"));
        form.reset(values);
        router.refresh();
        return;
      }
      setFormError(result.formError ?? null);
      for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
        form.setError(field as keyof ProfileInput, { message });
      }
    });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4" noValidate>
        <AuthAlert message={formError} />
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => <AuthInput label={ta("name")} autoComplete="name" {...field} />}
        />
        <FormField
          control={form.control}
          name="username"
          render={({ field }) => (
            <AuthInput
              label={ta("username")}
              autoComplete="username"
              autoCapitalize="none"
              hint={ta("usernameHint")}
              hintTone={usernameTone(username, defaults.username)}
              {...field}
            />
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <AuthInput label={ta("email")} type="email" autoComplete="email" {...field} />
          )}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={isPending || !dirty} className={saveButtonClass}>
            {isPending && <Loader2 className="animate-spin" aria-hidden />}
            {tc("save")}
          </Button>
          {!dirty && <span className="text-sm text-lingrow-subtle">{t("noChanges")}</span>}
        </div>
      </form>
    </Form>
  );
}
