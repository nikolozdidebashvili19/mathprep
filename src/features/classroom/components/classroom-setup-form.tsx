'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Loader2, School } from 'lucide-react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';

import { useCreateClassroom } from '@/features/classroom/hooks/use-create-classroom';
import { CreateClassroomSchema, CreateClassroomType } from '@/features/classroom/validations/classroom.validation';
import { Button } from '@/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/shared/components/ui/form';
import { Input } from '@/shared/components/ui/input';
import { CLASSROOM_SETUP_COPY as COPY } from '@/shared/const/classroom.const';

/** Teacher sign-up: name the class (and the school). The join code is generated on the server. */
export const ClassroomSetupForm = ({ backHref }: { backHref: string }) => {
  const { create, pending, error } = useCreateClassroom();
  const form = useForm<CreateClassroomType>({
    resolver: zodResolver(CreateClassroomSchema),
    defaultValues: { name: '', school: '' },
  });

  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader>
        <Link href={backHref} className="mb-2 inline-flex w-fit items-center gap-1 text-sm font-extrabold text-sky hover:underline">
          <ArrowLeft className="size-4" />
          {COPY.back}
        </Link>
        <span
          aria-hidden="true"
          className="mb-2 inline-flex size-12 items-center justify-center rounded-2xl bg-sky text-sky-foreground shadow-edge-sky"
        >
          <School className="size-6" />
        </span>
        <CardTitle className="text-2xl font-extrabold">{COPY.title}</CardTitle>
        <CardDescription>{COPY.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(create)} className="flex flex-col gap-5">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{COPY.name}</FormLabel>
                  <FormControl>
                    <Input placeholder={COPY.namePlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="school"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{COPY.school}</FormLabel>
                  <FormControl>
                    <Input placeholder={COPY.schoolPlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {error && <p className="text-sm font-bold text-destructive">{error}</p>}
            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending && <Loader2 className="size-5 animate-spin" />}
              {pending ? COPY.submitting : COPY.submit}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};
